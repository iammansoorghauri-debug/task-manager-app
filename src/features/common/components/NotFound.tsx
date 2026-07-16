import { useNavigate } from "react-router";

function NotFound() {
  const navigate = useNavigate();

  return (
    <div className="min-h-screen flex items-center justify-center bg-bg px-4">
      <div className="w-full max-w-md text-center">
        <div className="mb-8">
          <p className="text-6xl font-bold text-accent mb-2">404</p>
          <h1 className="font-display text-3xl font-semibold text-ink mb-2">
            Page Not Found
          </h1>
          <p className="text-muted mb-8">
            Sorry, the page you're looking for doesn't exist or has been moved.
          </p>
        </div>

        <div className="flex flex-col gap-3 sm:flex-row sm:gap-3 justify-center">
          <button
            onClick={() => navigate("/")}
            className="rounded-lg bg-accent text-white font-medium py-2.5 px-6 hover:bg-accent-hover transition focus:outline-none focus:ring-2 focus:ring-accent focus:ring-offset-2"
          >
            Go Home
          </button>
          <button
            onClick={() => navigate(-1)}
            className="rounded-lg border border-border bg-white text-ink font-medium py-2.5 px-6 hover:bg-muted/5 transition focus:outline-none focus:ring-2 focus:ring-accent focus:ring-offset-2"
          >
            Go Back
          </button>
        </div>
      </div>
    </div>
  );
}

export default NotFound;
