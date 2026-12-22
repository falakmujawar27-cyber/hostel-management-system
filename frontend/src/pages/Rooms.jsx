
import { useCallback, useEffect, useState } from "react";
import { useAuth } from "../context/AuthContext";
import api from "../api/axios";
import { RoomStatusBadge } from "../components/StatusBadges";

const fetchRooms = () => api.get("/rooms").then((res) => res.data.rooms);

export default function Rooms(){
    const {user, refreshUser} = useAuth();
    const [rooms, setRooms] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [actingOn, setActingOn] = useState(null);

    const load = useCallback(async () => {
        setLoading(true);
        try {
            setRooms(await fetchRooms());
            setError('');
        } catch (err) {
            setError(err.response?.data?.message || 'Could not load rooms.');
        } finally {
            setLoading(false);
        }
    }, []);

    useEffect(() => {
        let active = true;
        fetchRooms()
            .then((loadedRooms) => {
                if (active) {
                    setRooms(loadedRooms);
                    setError('');
                }
            })
            .catch((err) => {
                if (active) {
                    setError(err.response?.data?.message || 'Could not load rooms.');
                }
            })
            .finally(() => {
                if (active) setLoading(false);
            });

        return () => {
            active = false;
        };
    }, []);

    const handleAllocate = async (roomId) => {
        setError('');
        setActingOn(roomId);
        try{
            await api.post(`/rooms/${roomId}/allocate`);
            await refreshUser();
            await load();
        } catch(err){
            setError(err.response?.data?.message || 'Could not allocate this room.');
        } finally {
            setActingOn(null);
        }
    };

    const handleVacate = async () => {
        if(!window.confirm('Vacate your current room?')) return;
        setActingOn('vacate');
        try{
            await api.post('/rooms/vacate');
            await refreshUser();
            await load();
        } catch(err){
            setError(err.response?.data?.message || 'Could not vacate room.');
        } finally{
            setActingOn(null);
        }
    };

    const myRoomId = user?.room?._id || user?.room;
    const isStudent = user?.role?.toLowerCase() === 'student';
    const visibleRooms = isStudent && myRoomId
        ? rooms.filter((room) => String(room._id) === String(myRoomId))
        : rooms;

    return (
        <div className="mx-auto max-w-5xl px-6 py-10">
            <h1 className="font-display text-2xl font-bold">Hostel Rooms</h1>
            <p className="mt-1 text-sm text-ink/60">Browse rooms and their current occupancy.</p>

            {error && <div className="mt-4 rounded-xl bg-rose-50 px-4 py-3 text-sm text-rose-700">{error}</div>}

            {isStudent && myRoomId && (
                <div className="mt-4 flex items-center justify-between rounded-xl border border-forest/30 bg-forest/5 px-4 py-3 text-sm">
                    <span>You're currently assigned to a room.</span>
                    <button onClick={handleVacate} disabled={actingOn === 'vacate'} className="font-semibold text-rose-600 hover:underline">
                        {actingOn === 'vacate' ? 'Vacating...' : 'Vacate room'}
                    </button>
                </div>
            )}

            <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
                {loading && <p className="text-sm text-ink/50">Loading rooms....</p>}
                {!loading && visibleRooms.length === 0 && <p className="text-sm text-ink/50">No rooms have been added yet.</p>}
                {visibleRooms.map((room) => (
                    <div key={room._id} className="card">
                        <div className="flex items-start justify-between gap-3">
                            <div>
                                <h3 className="font-display text-lg font-bold">Room {room.roomNumber}</h3>
                                <p className="text-xs text-ink/45 capitalize">{room.type} • Floor {room.floor}</p>
                            </div>
                            <RoomStatusBadge status={room.status?.toLowerCase()} />
                        </div>

                        <div className="mt-3 flex items-center justify-between text-sm">
                            <span className="text-ink/60">
                                {room.occupantCount}/{room.capacity} occupied
                            </span>
                            <span className="font-semibold">
                                ₹{Number(room.feePerMonth).toLocaleString('en-IN')}/mo
                            </span>
                        </div>

                        {room.amenities?.length > 0 && (
                            <div className="mt-2 flex flex-wrap gap-1">
                                {room.amenities.map((a) => (
                                    <span key={a} className="badge bg-ink/5 text-ink/60">
                                        {a}
                                    </span>
                                ))}
                            </div>
                        )}

                        {room.occupants?.length > 0 && (
                            <p className="mt-3 text-xs text-ink/45">
                                {room.occupants.map((o) => o.name).join(', ')}
                            </p>
                        )}

                        {isStudent && room.status?.toLowerCase() === 'available' && String(myRoomId) !== String(room._id) && (
                            <button
                                onClick={() => handleAllocate(room._id)}
                                disabled={actingOn === room._id}
                                className="btn-accent mt-4 w-full"
                            >
                                {actingOn === room._id ? 'Allocating...' : 'Move into this room'}
                            </button>
                        )}
                    </div>
                ))}
            </div>
        </div>
    );
}
