import { FormEvent, useEffect, useState } from 'react';
import { supabase } from '../../lib/supabaseClient';

type Service = {
  id: string;
  name: string;
  duration_min: number;
  price_cents: number;
  active: boolean;
};

type Employee = {
  id: string;
  profiles: {
    full_name: string | null;
    role: string;
  };
};

function currency(cents: number) {
  return new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(cents / 100);
}

export default function AdminHome() {
  const [services, setServices] = useState<Service[]>([]);
  const [employees, setEmployees] = useState<Employee[]>([]);
  const [name, setName] = useState('');
  const [duration, setDuration] = useState(30);
  const [price, setPrice] = useState(4500);
  const [error, setError] = useState<string | null>(null);

  const loadData = async () => {
    const [{ data: serviceData }, { data: employeeData }] = await Promise.all([
      supabase
        .from('services')
        .select('id, name, duration_min, price_cents, active')
        .order('created_at', { ascending: false }),
      supabase
        .from('employees')
        .select(
          `
          id,
          profiles:profiles (
            full_name,
            role
          )
        `,
        )
        .order('created_at', { ascending: true }),
    ]);

    setServices(serviceData ?? []);
    setEmployees(employeeData ?? []);
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleAddService = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError(null);

    if (!name.trim()) {
      setError('Service name is required.');
      return;
    }

    const { error: insertError } = await supabase.from('services').insert({
      name,
      duration_min: duration,
      price_cents: price,
      active: true,
    });

    if (insertError) {
      setError(insertError.message);
      return;
    }

    setName('');
    setDuration(30);
    setPrice(4500);
    await loadData();
  };

  const toggleService = async (service: Service) => {
    await supabase
      .from('services')
      .update({ active: !service.active })
      .eq('id', service.id);
    await loadData();
  };

  return (
    <div className="space-y-10">
      <section className="rounded-lg border border-slate-200 bg-white p-6 shadow-sm">
        <h2 className="text-xl font-semibold text-slate-900">Manage services</h2>
        <p className="mt-1 text-sm text-slate-600">Add or deactivate grooming services.</p>

        <form className="mt-6 grid gap-4 md:grid-cols-4" onSubmit={handleAddService}>
          <label className="flex flex-col gap-1 text-sm font-medium text-slate-700 md:col-span-2">
            Name
            <input
              value={name}
              onChange={(event) => setName(event.target.value)}
              placeholder="Deluxe grooming package"
              className="rounded-md border border-slate-300 px-3 py-2 shadow-sm focus:border-brand focus:outline-none focus:ring-2 focus:ring-brand-light"
              required
            />
          </label>
          <label className="flex flex-col gap-1 text-sm font-medium text-slate-700">
            Duration (minutes)
            <input
              type="number"
              min={15}
              step={5}
              value={duration}
              onChange={(event) => setDuration(Number(event.target.value))}
              className="rounded-md border border-slate-300 px-3 py-2 shadow-sm focus:border-brand focus:outline-none focus:ring-2 focus:ring-brand-light"
              required
            />
          </label>
          <label className="flex flex-col gap-1 text-sm font-medium text-slate-700">
            Price (USD)
            <input
              type="number"
              min={0}
              step={5}
              value={price / 100}
              onChange={(event) => setPrice(Number(event.target.value) * 100)}
              className="rounded-md border border-slate-300 px-3 py-2 shadow-sm focus:border-brand focus:outline-none focus:ring-2 focus:ring-brand-light"
              required
            />
          </label>
          <button
            type="submit"
            className="md:col-span-4 rounded-md bg-brand px-4 py-2 text-sm font-semibold text-white shadow-sm hover:bg-brand-dark"
          >
            Add service
          </button>
        </form>

        {error && (
          <p className="mt-4 rounded-md bg-red-50 px-3 py-2 text-sm text-red-700">{error}</p>
        )}

        <div className="mt-8 space-y-3">
          {services.map((service) => (
            <div
              key={service.id}
              className="flex flex-col gap-3 rounded-lg border border-slate-200 bg-slate-50 p-4 shadow-sm md:flex-row md:items-center md:justify-between"
            >
              <div>
                <h3 className="text-sm font-semibold text-slate-900">{service.name}</h3>
                <p className="text-sm text-slate-600">
                  {service.duration_min} minutes • {currency(service.price_cents)}
                </p>
              </div>
              <button
                type="button"
                onClick={() => toggleService(service)}
                className={`rounded-md px-3 py-2 text-sm font-semibold shadow-sm ${
                  service.active
                    ? 'bg-red-100 text-red-700 hover:bg-red-200'
                    : 'bg-green-100 text-green-700 hover:bg-green-200'
                }`}
              >
                {service.active ? 'Deactivate' : 'Activate'}
              </button>
            </div>
          ))}
          {services.length === 0 && (
            <p className="text-sm text-slate-500">No services configured yet.</p>
          )}
        </div>
      </section>

      <section className="rounded-lg border border-slate-200 bg-white p-6 shadow-sm">
        <h2 className="text-xl font-semibold text-slate-900">Team members</h2>
        <p className="mt-1 text-sm text-slate-600">
          Invite or promote users to manage appointments on behalf of the business.
        </p>

        <div className="mt-6 space-y-3">
          {employees.map((employee) => (
            <div
              key={employee.id}
              className="flex items-center justify-between rounded-lg border border-slate-200 bg-slate-50 px-4 py-3"
            >
              <div>
                <p className="text-sm font-semibold text-slate-900">
                  {employee.profiles?.full_name ?? 'Team member'}
                </p>
                <p className="text-xs uppercase tracking-wide text-slate-500">
                  {employee.profiles?.role}
                </p>
              </div>
              {/* Placeholder for future assignment features */}
            </div>
          ))}

          {employees.length === 0 && (
            <p className="text-sm text-slate-500">No employees added yet.</p>
          )}
        </div>
      </section>
    </div>
  );
}

