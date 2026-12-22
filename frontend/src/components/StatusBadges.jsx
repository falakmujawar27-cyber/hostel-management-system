
const ROOM_STATUS_STYLES = {
    available: 'bg-forest/10 text-forest',
    full: 'bg-clay/10 text-clay',
    maintenance: 'bg-rose-100 text-rose-700',
};

const COMPLAINT_STATUS_STYLES = {
    open: 'bg-ink/8 text-ink/70',
    'in-progress': 'bg-clay/10 text-clay',
    resolved: 'bg-emerald-100 text-emerald-700',
    rejected: 'bg-rose-100 text-rose-700',
};

const LEAVE_STATUS_STYLES = {
    pending: 'bg-ink/8 text-ink/70',
    approved: 'bg-emerald-100 text-emerald-700',
    rejected: 'bg-rose-100 text-rose-700',
};

const FEE_STATUS_STYLES = {
    pending: 'bg-ink/8 text-ink/70',
    paid: 'bg-emerald-100 text-emerald-700',
    overdue: 'bg-rose-100 text-rose-700',
};

const PRIORITY_STYLES = {
    low: 'bg-ink/8 text-ink/60',
    medium: 'bg-clay/10 text-clay',
    high: 'bg-rose-100 text-rose-700',
};

export function RoomStatusBadge({ status }){
    return <span className={`badge ${ROOM_STATUS_STYLES[status] || ROOM_STATUS_STYLES.available} capitalize`}>{status}</span>;
}

export function ComplaintStatusBadge({ status }){
    const label = status.replace('-', ' ');
    return <span className={`badge ${COMPLAINT_STATUS_STYLES[status] || COMPLAINT_STATUS_STYLES.open} capitalize`}>
        {label}
    </span>;
}

export function LeaveStatusBadge({ status }){
    return <span className={`badge ${LEAVE_STATUS_STYLES[status] || LEAVE_STATUS_STYLES.pending} capitalize`}>{status}</span>;
}

export function FeeStatusBadge({ status }){
    return <span className={`badge ${FEE_STATUS_STYLES[status] || FEE_STATUS_STYLES.pending} capitalize`}>{status}</span>;
}

export function PriorityBadge({ priority }){
    return <span className={`badge ${PRIORITY_STYLES[priority] || PRIORITY_STYLES.medium} capitalize`}>{priority}</span>;
}
