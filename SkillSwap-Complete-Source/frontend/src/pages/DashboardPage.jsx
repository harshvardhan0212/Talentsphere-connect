import { Link } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

function SkillList({ title, skills = [], emptyText, accent }) {
  return (
    <article className="rounded-2xl border border-ink/10 bg-white p-6 shadow-soft">
      <div className={`mb-5 h-1.5 w-12 rounded-full ${accent}`} />
      <h2 className="text-lg font-black">{title}</h2>

      {skills.length ? (
        <div className="mt-4 flex flex-wrap gap-2">
          {skills.map((skill) => (
            <span
              key={skill}
              className="rounded-full bg-cream px-3 py-1.5 text-sm font-semibold text-ink/75"
            >
              {skill}
            </span>
          ))}
        </div>
      ) : (
        <p className="mt-4 text-sm leading-6 text-ink/50">
          {emptyText}
        </p>
      )}
    </article>
  );
}

export default function DashboardPage() {
  const { user } = useAuth();

  if (!user) {
    return (
      <div className="grid min-h-[50vh] place-items-center">
        <div className="text-lg font-semibold">
          Loading Dashboard...
        </div>
      </div>
    );
  }

  const firstName = user?.fullName
    ? user.fullName.split(" ")[0]
    : "User";

  const profileFields = [
    user.bio,
    user.college,
    user.branch,
    user.year,
    user.location,
    user.skillsOffered?.length,
    user.skillsWanted?.length,
  ];

  const completion = Math.round(
    (profileFields.filter(Boolean).length /
      profileFields.length) *
      100
  );

  return (
    <>
      <section className="relative overflow-hidden rounded-3xl bg-ink px-7 py-10 text-white sm:px-10">
        <div className="absolute -right-16 -top-24 h-72 w-72 rounded-full bg-coral/20" />
        <div className="absolute -bottom-32 right-28 h-64 w-64 rounded-full bg-mint/10" />

        <div className="relative max-w-2xl">
          <p className="text-sm font-bold uppercase tracking-[0.22em] text-mint">
            Your learning hub
          </p>

          <h1 className="mt-4 text-4xl font-black tracking-tight sm:text-5xl">
            Good to see you, {firstName}.
          </h1>

          <p className="mt-4 max-w-xl leading-7 text-white/65">
            Your SkillSwap foundation is ready. Complete your profile so future
            matching features have the right skills to work with.
          </p>

          <Link
            to="/profile"
            className="mt-7 inline-flex rounded-xl bg-coral px-5 py-3 font-bold text-white transition hover:bg-coral/90"
          >
            Complete profile
          </Link>
        </div>
      </section>

      <section className="mt-8 grid gap-5 md:grid-cols-[0.8fr_1.1fr_1.1fr]">
        <article className="rounded-2xl border border-ink/10 bg-mint p-6">
          <p className="text-sm font-bold uppercase tracking-[0.16em] text-ink/55">
            Profile strength
          </p>

          <p className="mt-4 text-5xl font-black">
            {completion}%
          </p>

          <div className="mt-5 h-2 overflow-hidden rounded-full bg-white/55">
            <div
              className="h-full rounded-full bg-ink"
              style={{ width: `${completion}%` }}
            />
          </div>

          <p className="mt-4 text-sm leading-6 text-ink/60">
            Add your skills, bio, and location to reach 100%.
          </p>
        </article>

        <SkillList
          title="Skills you can offer"
          skills={user.skillsOffered || []}
          emptyText="You have not added any teaching skills yet."
          accent="bg-coral"
        />

        <SkillList
          title="Skills you want"
          skills={user.skillsWanted || []}
          emptyText="Add a few things you would like to learn."
          accent="bg-mint"
        />
      </section>
    </>
  );
}