export default function PerformanceTable() {
  const songs = [
    { title: "Bohemian Rhapsody", score: 92, date: "2h ago" },
    { title: "Imagine", score: 88, date: "5h ago" },
    { title: "Hotel California", score: 95, date: "1d ago" },
    { title: "Yesterday", score: 85, date: "2d ago" },
  ];

  return (
    <div className="overflow-hidden">
      <table className="min-w-full">
        <thead>
          <tr>
            <th className="text-left text-xs font-medium text-gray-500 dark:text-gray-400">Song</th>
            <th className="text-right text-xs font-medium text-gray-500 dark:text-gray-400">Score</th>
            <th className="text-right text-xs font-medium text-gray-500 dark:text-gray-400">Date</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-gray-200 dark:divide-gray-800">
          {songs.map((song, i) => (
            <tr key={i}>
              <td className="whitespace-nowrap py-4 text-sm font-medium text-gray-900 dark:text-white">
                {song.title}
              </td>
              <td className="whitespace-nowrap py-4 text-right text-sm text-gray-600 dark:text-gray-400">
                {song.score}
              </td>
              <td className="whitespace-nowrap py-4 text-right text-sm text-gray-500 dark:text-gray-500">
                {song.date}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
