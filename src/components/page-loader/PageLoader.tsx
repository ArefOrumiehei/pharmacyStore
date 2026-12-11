export default function PageLoader() {
  return (
    <div className="flex items-center justify-center w-full min-h-[60vh]">
      <div className="flex flex-col items-center gap-3">
        <div className="w-8 h-8 rounded-full border-2 border-blue-800 border-t-transparent animate-spin" />
        <p className="text-sm text-gray-400">در حال بارگذاری...</p>
      </div>
    </div>
  )
}