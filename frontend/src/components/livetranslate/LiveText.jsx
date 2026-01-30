export default function LiveText({ messages }) {
  // Instead of messages[0], take the LAST and NEWEST message
  const latest = messages[messages.length - 1]; 

  return (
    <section className="mt-4">
      <div className="text-xs uppercase tracking-wider text-slate-600 dark:text-slate-500 mb-2">
        Live Transcript
        <p>{latest?.model}</p>
      </div>

      <div
        className="
          m-1 p-4 rounded-3xl border border-slate-300 dark:border-border2
          bg-white dark:bg-bgText/95
          h-[260px] overflow-y-auto shadow-soft
        "
      >
        {!messages.length ? (
          <div className="h-full flex flex-col items-center justify-center text-slate-500 dark:text-slate-400 text-xs">
            <p>Waiting for gestures...</p>
            <p>Show your hand in front of the camera.</p>
          </div>
        ) : (
          <div>         

            {/* Prediction text (optional) */}
            <p className="text-green-600 dark:text-green-400 text-lg mt-3">
              Prediction: <strong>{latest?.prediction}</strong>
            </p>

            <p className="text-slate-500 text-xs">
              Confidence: {(latest?.confidence * 100).toFixed(1)}%
            </p>
          </div>
        )}
      </div>
    </section>
  );
}
