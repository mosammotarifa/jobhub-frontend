
import Link from "next/link";
import {
  ArrowRight,
  BriefcaseBusiness,
  MapPin,
  Clock,
} from "lucide-react";

const featuredJobs = [
  {
    _id: "1",
    title: "Frontend Developer",
    company: "Tech Solutions",
    location: "Dhaka, Bangladesh",
    type: "Full-time",
    salary: "৳40,000 - ৳60,000",
    postedAt: "2 days ago",
  },
  {
    _id: "2",
    title: "UI/UX Designer",
    company: "Creative Studio",
    location: "Remote",
    type: "Full-time",
    salary: "৳30,000 - ৳50,000",
    postedAt: "1 day ago",
  },
  {
    _id: "3",
    title: "Backend Developer",
    company: "Digital Solutions",
    location: "Dhaka, Bangladesh",
    type: "Full-time",
    salary: "৳50,000 - ৳80,000",
    postedAt: "3 days ago",
  },
  {
    _id: "4",
    title: "Digital Marketing Executive",
    company: "Marketing Hub",
    location: "Chittagong, Bangladesh",
    type: "Part-time",
    salary: "৳20,000 - ৳35,000",
    postedAt: "1 day ago",
  },
];

const FeaturedJobs = () => {
  return (
    <section className="bg-slate-50 px-4 py-20 sm:px-6">
      <div className="mx-auto max-w-7xl">
        {/* Section Heading */}
        <div className="mb-10 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <p className="mb-2 text-sm font-semibold uppercase tracking-wider text-blue-600">
              Featured Opportunities
            </p>
            <h2 className="text-3xl font-bold text-slate-900 sm:text-4xl">
              Featured Jobs
            </h2>
            <p className="mt-3 max-w-xl text-slate-500">
              Explore hand-picked opportunities from companies looking for
              talented people like you.
            </p>
          </div>

          <Link
            href="/jobs"
            className="inline-flex items-center gap-2 font-semibold text-blue-600 transition hover:text-blue-700"
          >
            Explore All Jobs
            <ArrowRight size={18} />
          </Link>
        </div>

        {/* Job Cards */}
        <div className="grid gap-5 md:grid-cols-2">
          {featuredJobs.map((job) => (
            <div
              key={job._id}
              className="group rounded-2xl border border-slate-200 bg-white p-6 transition hover:-translate-y-1 hover:border-blue-200 hover:shadow-lg"
            >
              <div className="mb-5 flex items-start justify-between">
                <div className="flex items-center gap-4">
                  <div className="flex size-12 items-center justify-center rounded-xl bg-blue-50 text-blue-600">
                    <BriefcaseBusiness size={24} />
                  </div>

                  <div>
                    <h3 className="font-bold text-slate-900">
                      {job.title}
                    </h3>
                    <p className="mt-1 text-sm text-slate-500">
                      {job.company}
                    </p>
                  </div>
                </div>

                <span className="rounded-full bg-amber-50 px-3 py-1 text-xs font-semibold text-amber-700">
                  Featured
                </span>
              </div>

              <div className="flex flex-wrap gap-3 text-sm text-slate-500">
                <span className="inline-flex items-center gap-1.5">
                  <MapPin size={15} />
                  {job.location}
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <Clock size={15} />
                  {job.type}
                </span>
              </div>

              <div className="mt-5 flex flex-col justify-between gap-3 border-t border-slate-100 pt-5 sm:flex-row sm:items-center">
                <div>
                  <p className="font-bold text-slate-900">{job.salary}</p>
                  <p className="mt-1 text-xs text-slate-400">
                    Posted {job.postedAt}
                  </p>
                </div>

                <Link
                  href={`/jobs/${job._id}`}
                  className="inline-flex items-center justify-center gap-2 rounded-lg bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-blue-700"
                >
                  View Details
                  <ArrowRight size={16} />
                </Link>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default FeaturedJobs;
