export default function PlatformFeatureCard({
    icon,
    title,
    description
  }: {
    icon: string;
    title: string;
    description: string;
  }) {
    return (
      <div className="group relative overflow-hidden rounded-xl border border-gray-200 p-6 shadow-sm transition-all hover:shadow-md">
        <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-lg bg-blue-50 text-2xl text-blue-600 transition-colors group-hover:bg-blue-100">
          {icon}
        </div>
        <h3 className="mb-2 text-lg font-semibold text-gray-900">{title}</h3>
        <p className="text-gray-600">{description}</p>
      </div>
    );
  }