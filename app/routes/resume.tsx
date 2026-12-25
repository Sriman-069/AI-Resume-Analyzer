
import { useNavigate, useParams, Link } from 'react-router';
import { useEffect, useState } from 'react';
import { usePuterStore } from '~/lib/puter';
import Summary from '~/components/Summary';
import ATS from '~/components/ATS';
import Details from '~/components/Details';

export const meta = () => [
  { title: 'Resumind | Review' },
  {
    name: 'description',
    content: 'Detailed overview of your resume',
  },
];

const Resume = () => {
  const { auth, isLoading, fs, kv } = usePuterStore();
  const { id } = useParams();
  const navigate = useNavigate();

  const [imageUrl, setImageUrl] = useState('');
  const [resumeUrl, setResumeUrl] = useState('');
  const [feedback, setFeedback] = useState<Feedback | null>(null);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!isLoading && !auth.isAuthenticated) {
      navigate(`/auth?next=/resume/${id}`);
    }
  }, [isLoading, auth.isAuthenticated, navigate, id]);

  useEffect(() => {
    if (isLoading || !auth.isAuthenticated || !id) return;

    let cancelled = false;
    let createdImageUrl = '';
    let createdResumeUrl = '';

    const loadResume = async () => {
      try {
        setError('');

        // Correct storage key
        const resumeData = await kv.get(`resume:${id}`);

        if (!resumeData) {
          throw new Error('Resume not found in storage.');
        }

        const data = JSON.parse(resumeData);

        // Load original PDF
        const resumeBlob = await fs.read(data.resumePath);

        if (!resumeBlob) {
          throw new Error('Could not load resume PDF.');
        }

        createdResumeUrl = URL.createObjectURL(resumeBlob);

        // Correct image property: data.image
        const imageBlob = await fs.read(data.image);

        if (!imageBlob) {
          throw new Error('Could not load resume preview image.');
        }

        createdImageUrl = URL.createObjectURL(imageBlob);

        if (cancelled) {
          URL.revokeObjectURL(createdResumeUrl);
          URL.revokeObjectURL(createdImageUrl);
          return;
        }

        setResumeUrl(createdResumeUrl);
        setImageUrl(createdImageUrl);
        setFeedback(data.feedback || null);

        console.log('Resume loaded successfully:', data);

      } catch (error) {
        if (!cancelled) {
          console.error('Resume loading error:', error);

          setError(
            error instanceof Error
              ? error.message
              : 'Failed to load resume.'
          );
        }
      }
    };

    loadResume();

    return () => {
      cancelled = true;

      if (createdImageUrl) {
        URL.revokeObjectURL(createdImageUrl);
      }

      if (createdResumeUrl) {
        URL.revokeObjectURL(createdResumeUrl);
      }
    };
  }, [id, isLoading, auth.isAuthenticated, fs, kv]);

  if (isLoading) {
    return (
      <main className="flex items-center justify-center min-h-screen">
        <p>Loading...</p>
      </main>
    );
  }

  if (!auth.isAuthenticated) {
    return null;
  }

  return (
    <main className="!pt-0">
      <nav className="resume-nav">
        <Link to="/" className="back-button">
          <img
            src="/icons/back.svg"
            alt="Back"
            className="w-2.5 h-2.5"
          />
          <span className="text-grey-800 text-sm font-semibold">
            Back to Homepage
          </span>
        </Link>
      </nav>

      <div className="flex flex-row w-full max-lg:flex-col-reverse">

        <section className="feedback-section bg-cover h-[100vh] sticky top-0 items-center justify-center">

          {imageUrl && resumeUrl && (
            <div className="animate-in fade-in duration-1000 gradient-border max-sm:m-0 h-[90%] max-w-xl:h-fit w-fit">
              <a
                href={resumeUrl}
                target="_blank"
                rel="noopener noreferrer"
              >
                <img
                  src={imageUrl}
                  alt="Resume preview"
                  className="w-full h-full object-contain rounded-2xl"
                />
              </a>
            </div>
          )}

        </section>

        <section className="feedback-section">
          <h2 className="text-4xl !text-black font-bold">
            Resume Review
          </h2>

          {error ? (
            <p className="text-red-500 mt-6">{error}</p>
          ) : feedback ? (
            <div className="flex flex-col gap-8 animate-in fade-in duration-1000">
              <Summary feedback={feedback} />

              <ATS
                score={feedback.ATS?.score || 0}
                suggestions={feedback.ATS?.tips || []}
              />

              <Details feedback={feedback} />
            </div>
          ) : (
            <img
              src="/images/resume-scan-2.gif"
              className="w-full"
              alt="Loading resume analysis"
            />
          )}
        </section>

      </div>
    </main>
  );
};

export default Resume;
