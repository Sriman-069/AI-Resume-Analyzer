type Suggestion = {
  type: "good" | "improve";
  tip: string;
};

const ATS = ({
  score,
  suggestions,
}: {
  score: number;
  suggestions: Suggestion[];
}) => {
  const scoreStyle =
    score > 69
      ? {
          background: "from-green-100",
          icon: "/icons/ats-good.svg",
          iconAlt: "Good ATS score",
        }
      : score > 49
        ? {
            background: "from-yellow-100",
            icon: "/icons/ats-warning.svg",
            iconAlt: "Average ATS score",
          }
        : {
            background: "from-red-100",
            icon: "/icons/ats-bad.svg",
            iconAlt: "Low ATS score",
          };

  return (
    <div className={`rounded-2xl bg-gradient-to-br ${scoreStyle.background} to-white p-6 shadow-md`}>
      <div className="flex items-center gap-4">
        <img src={scoreStyle.icon} alt={scoreStyle.iconAlt} className="h-12 w-12" />
        <h2 className="text-2xl font-bold">ATS Score - {score}/100</h2>
      </div>

      <div className="mt-6">
        <h3 className="text-lg font-semibold">Applicant Tracking System (ATS) Compatibility</h3>
        <p className="mt-2 text-gray-600">
          Applicant tracking systems scan resumes for relevant skills and experience before they
          reach a recruiter. Use these insights to make your resume easier for an ATS to read.
        </p>

        <ul className="mt-4 flex flex-col gap-3">
          {suggestions.map((suggestion, index) => (
            <li key={`${suggestion.type}-${index}`} className="flex items-start gap-3">
              <img
                src={suggestion.type === "good" ? "/icons/check.svg" : "/icons/warning.svg"}
                alt={suggestion.type === "good" ? "Good" : "Improvement suggestion"}
                className="mt-0.5 h-5 w-5 shrink-0"
              />
              <span>{suggestion.tip}</span>
            </li>
          ))}
        </ul>

        <p className="mt-5 font-medium">
          Keep refining your resume to improve its ATS compatibility and stand out to recruiters.
        </p>
      </div>
    </div>
  );
};

export default ATS;