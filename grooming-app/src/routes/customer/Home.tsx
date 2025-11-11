import { useEffect, useMemo, useState } from 'react';
import { addMinutes, format, parseISO } from 'date-fns';
import { supabase } from '../../lib/supabaseClient';
import { useAuth } from '../../context/AuthContext';

type Service = {
  id: string;
  name: string;
  duration_min: number;
  price_cents: number;
};

type Employee = {
  id: string;
  profiles: {
    full_name: string | null;
  };
};

type Appointment = {
  id: string;
  starts_at: string;
  ends_at: string;
  status: string;
  services: {
    name: string;
  };
  employees: {
    profiles: {
      full_name: string | null;
    };
  };
};

type NewAppointment = {
  serviceId: string;
  employeeId: string;
  startsAt: string;
};

const initialState: NewAppointment = {
  serviceId: '',
  employeeId: '',
  startsAt: '',
};

function currencyFromCents(cents: number) {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
  }).format(cents / 100);
}

export default function CustomerHome() {
  const { user } = useAuth();

  const [services, setServices] = useState<Service[]>([]);
  const [employees, setEmployees] = useState<Employee[]>([]);
  const [upcoming, setUpcoming] = useState<Appointment[]>([]);
  const [form, setForm] = useState<NewAppointment>(initialState);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    async function loadData() {
      const [{ data: servicesData }, { data: employeesData }] = await Promise.all([
        supabase
          .from('services')
          .select('id, name, duration_min, price_cents')
          .eq('active', true)
          .order('name', { ascending: true }),
        supabase
          .from('employees')
          .select('id, profiles ( full_name )')
          .order('created_at', { ascending: true }),
      ]);

      setServices(servicesData ?? []);
      setEmployees(employeesData ?? []);
    }

    loadData();
  }, []);

  useEffect(() => {
    if (!user) return;

    async function loadAppointments() {
      const { data } = await supabase
        .from('appointments')
        .select(`
          id,
          starts_at,
          ends_at,
          status,
          services:service_id ( name ),
          employees:employee_id (
            profiles:profiles (
              full_name
            )
          )
        `)
        .eq('customer_id', user.id)
        .order('starts_at', { ascending: true })
        .gte('starts_at', new Date().toISOString());

      setUpcoming(data ?? []);
    }

    loadAppointments();
  }, [user]);

  const selectedService = useMemo(
    () => services.find((service) => service.id === form.serviceId),
    [form.serviceId, services],
  );

  const handleChange = (newState: Partial<NewAppointment>) => {
    setForm((prev) => ({ ...prev, ...newState }));
  };

  const submitBooking = async () => {
    if (!user) return;

    setError(null);

    if (!form.serviceId || !form.employeeId || !form.startsAt) {
      setError('Please choose a service, team member, and start time.');
      return;
    }

    const start = new Date(form.startsAt);
    if (Number.isNaN(start.getTime())) {
      setError('Please choose a valid date.');
      return;
    }

    if (!selectedService) {
      setError('Selected service not found.');
      return;
    }

    const endsAt = addMinutes(start, selectedService.duration_min);

    setLoading(true);
    const { error: insertError } = await supabase.from('appointments').insert({
      customer_id: user.id,
      employee_id: form.employeeId,
      service_id: form.serviceId,
      starts_at: start.toISOString(),
      ends_at: endsAt.toISOString(),
    });

    setLoading(false);

    if (insertError) {
      setError(insertError.message);
      return;
    }

    setForm(initialState);
    setError('Appointment requested! We will confirm shortly.');
  };

  return (
    <div className="space-y-12">
      <section className="rounded-lg border border-slate-200 bg-white p-6 shadow-sm">
        <h2 className="text-xl font-semibold text-slate-900">Book an appointment</h2>
        <p className="mt-1 text-sm text-slate-600">
          Choose the service, team member, and preferred start time.
        </p>

        <div className="mt-6 grid gap-4 md:grid-cols-2">
          <label className="flex flex-col gap-1 text-sm font-medium text-slate-700">
            Service
            <select
              value={form.serviceId}
              onChange={(event) => handleChange({ serviceId: event.target.value })}
              className="rounded-md border border-slate-300 px-3 py-2 shadow-sm focus:border-brand focus:outline-none focus:ring-2 focus:ring-brand-light"
            >
              <option value="">Select a service</option>
              {services.map((service) => (
                <option key={service.id} value={service.id}>
                  {service.name} • {service.duration_min} mins • {currencyFromCents(service.price_cents)}
                </option>
              ))}
            </select>
          </label>

          <label className="flex flex-col gap-1 text-sm font-medium text-slate-700">
            Team member
            <select
              value={form.employeeId}
              onChange={(event) => handleChange({ employeeId: event.target.value })}
              className="rounded-md border border-slate-300 px-3 py-2 shadow-sm focus:border-brand focus:outline-none focus:ring-2 focus:ring-brand-light"
            >
              <option value="">Select a groomer</option>
              {employees.map((employee) => (
                <option key={employee.id} value={employee.id}>
                  {employee.profiles?.full_name ?? 'Team member'}
                </option>
              ))}
            </select>
          </label>

          <label className="flex flex-col gap-1 text-sm font-medium text-slate-700 md:col-span-2">
            Preferred start time
            <input
              type="datetime-local"
              value={form.startsAt}
              onChange={(event) => handleChange({ startsAt: event.target.value })}
              className="rounded-md border border-slate-300 px-3 py-2 shadow-sm focus:border-brand focus:outline-none focus:ring-2 focus:ring-brand-light"
            />
          </label>
        </div>

        <div className="mt-6 flex items-center gap-3">
          <button
            type="button"
            onClick={submitBooking}
            disabled={loading}
            className="rounded-md bg-brand px-4 py-2 text-sm font-semibold text-white shadow-sm hover:bg-brand-dark disabled:cursor-not-allowed disabled:opacity-75"
          >
            {loading ? 'Submitting…' : 'Submit request'}
          </button>
          {selectedService && (
            <p className="text-sm text-slate-600">
              Estimated finish:{' '}
              <span className="font-medium text-slate-900">
                {form.startsAt
                  ? format(addMinutes(parseISO(form.startsAt), selectedService.duration_min), 'PPpp')
                  : '—'}
              </span>
            </p>
          )}
        </div>

        {error && (
          <p className="mt-4 rounded-md bg-blue-50 px-3 py-2 text-sm text-blue-900">{error}</p>
        )}
      </section>

      <section className="rounded-lg border border-slate-200 bg-white p-6 shadow-sm">
        <h2 className="text-xl font-semibold text-slate-900">Upcoming appointments</h2>
        <p className="mt-1 text-sm text-slate-600">
          Confirmed and pending appointments for the future.
        </p>

        <div className="mt-6 space-y-4">
          {upcoming.length === 0 && (
            <p className="text-sm text-slate-500">No upcoming appointments yet.</p>
          )}

          {upcoming.map((appointment) => (
            <div
              key={appointment.id}
              className="rounded-lg border border-slate-200 bg-slate-50 p-4 shadow-sm"
            >
              <div className="flex flex-col gap-2 md:flex-row md:items-center md:justify-between">
                <div>
                  <p className="text-sm font-semibold text-slate-900">
                    {appointment.services?.name ?? 'Service'}
                  </p>
                  <p className="text-sm text-slate-600">
                    With {appointment.employees?.profiles?.full_name ?? 'Team member'}
                  </p>
                </div>
                <div className="text-sm text-slate-600">
                  {format(parseISO(appointment.starts_at), 'PPpp')} –{' '}
                  {format(parseISO(appointment.ends_at), 'p')}
                </div>
              </div>
              <span className="mt-3 inline-flex w-fit items-center rounded-full bg-slate-200 px-3 py-1 text-xs font-semibold uppercase tracking-wide text-slate-700">
                {appointment.status}
              </span>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}

