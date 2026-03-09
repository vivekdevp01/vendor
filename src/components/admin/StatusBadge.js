export default function StatusBadge({ status }) {
  const statusStyles = {
    APPROVED: 'bg-green-100 text-green-800',
    PENDING: 'bg-yellow-100 text-yellow-800',
    REJECTED: 'bg-red-100 text-red-800',
  };

  return (
    <span className={`px-2.5 py-0.5 rounded-full text-xs font-medium ${
      statusStyles[status] || 'bg-gray-100 text-gray-800'
    }`}>
      {status}
    </span>
  );
}