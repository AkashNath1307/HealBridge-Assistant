
import {
  Activity,
  HeartPulse,
  Droplets,
  Weight,
  Thermometer,
  TrendingUp,
} from 'lucide-react'

const healthMetrics = [
  {
    name: 'Blood Pressure',
    value: '--/--',
    unit: 'mmHg',
    icon: HeartPulse,
    description: 'Blood pressure readings',
  },
  {
    name: 'Blood Sugar',
    value: '--',
    unit: 'mg/dL',
    icon: Droplets,
    description: 'Blood glucose readings',
  },
  {
    name: 'Body Weight',
    value: '--',
    unit: 'kg',
    icon: Weight,
    description: 'Weight measurements',
  },
  {
    name: 'Temperature',
    value: '--',
    unit: '°C',
    icon: Thermometer,
    description: 'Body temperature readings',
  },
]

function HealthRecords() {
  return (
    <div className="mx-auto w-full max-w-5xl p-8">
      <div className="mb-8">
        <h2 className="text-2xl font-bold text-slate-800">
          Health Records
        </h2>
        <p className="mt-2 text-sm text-slate-500">
          Monitor and manage your personal health readings.
        </p>
      </div>

      <div className="mb-6 grid grid-cols-1 gap-4 sm:grid-cols-2">
        {healthMetrics.map((metric) => {
          const Icon = metric.icon

          return (
            <div
              key={metric.name}
              className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm"
            >
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-slate-500">
                    {metric.name}
                  </p>
                  <div className="mt-3 flex items-baseline gap-2">
                    <span className="text-3xl font-bold text-slate-800">
                      {metric.value}
                    </span>
                    <span className="text-sm text-slate-500">
                      {metric.unit}
                    </span>
                  </div>
                </div>

                <div className="rounded-xl bg-teal-50 p-3 text-teal-600">
                  <Icon size={25} />
                </div>
              </div>

              <p className="mt-4 text-xs text-slate-400">
                {metric.description}
              </p>
            </div>
          )
        })}
      </div>

      <div className="rounded-2xl border border-slate-200 bg-white p-8 shadow-sm">
        <div className="flex items-center gap-3">
          <div className="rounded-xl bg-teal-50 p-3 text-teal-600">
            <TrendingUp size={24} />
          </div>

          <div>
            <h3 className="font-semibold text-slate-800">
              Health Trends
            </h3>
            <p className="text-sm text-slate-500">
              Track changes in your health over time.
            </p>
          </div>
        </div>

        <div className="py-12 text-center">
          <Activity
            size={38}
            className="mx-auto mb-4 text-slate-300"
          />

          <h4 className="font-medium text-slate-700">
            No health records available
          </h4>

          <p className="mt-2 text-sm text-slate-500">
            Your health readings and progress charts will appear here
            once you start recording measurements.
          </p>
        </div>
      </div>
    </div>
  )
}

export default HealthRecords
