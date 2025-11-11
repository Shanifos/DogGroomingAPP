import { useEffect, useState } from 'react';
import { format, parseISO } from 'date-fns';
import { supabase } from '../../lib/supabaseClient';
import { useAuth } from '../../context/AuthContext';

type EmployeeAppointment = {
  id: string;
  starts_at: string;
  ends_at: string;
  status: string;
  services: {
    name: string;
  };
  customers: {
    full_name: string | null;
  };
};

export default function EmployeeHome() {
  const { user } = useAuth();
  const [appointments, setAppointments] = useState<EmployeeAppointment[]>([]);

  useEffect(() => {
    if (!user) return;

    async function load() {
      const { data } = await supabase
        .from('appointments')
        .select(`
          id,
          starts_at,
          ends_at,
          status,
          services:service_id ( name ),
          customers:customer_id ( full_name )
        `)
        .eq('employee_id', user.id)
        .gte('starts_at', new Date().toISOString())
        .order('starts_at', { ascending: true });

      setAppointments(data ?? []);
    }

    load();
  }, [user]);

  return (
    <div className="space-y-6">
      <section className="rounded-lg border border-slate-200 bg-white p-6 shadow-sm">
        <h2 className="text-xl font-semibold text-slate-900">Upcoming schedule</h2>
        <p className="mt-1 text-sm text-slate-600">
          Confirm new bookings and review upcoming appointments.
        </p>

        <div className="mt-6 space-y-4">
          {appointments.length === 0 && (
            <p className="text-sm text-slate-500">No upcoming appointments.</p>
          )}

          {appointments.map((appointment) => (
            <div key={appointment.id} className="rounded-lg border border-slate-200 bg-slate-50 p-4">
              <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
                <div>
                  <p className="text-sm font-semibold text-slate-900">
                    {appointment.services?.name ?? 'Service'}
                  </p>
                  <p className="text-sm text-slate-600">
                    Client: {appointment.customers?.full_name ?? 'Customer'}
                  </p>
                </div>
                <div className="text-sm text-slate-600">
                  {format(parseISO(appointment.starts_at), 'PPpp')} –{' '}
                  {format(parseISO(appointment.ends_at), 'p')}
                </div>
              </div>

              <div className="mt-3 flex items-center justify-between">
                <span className="inline-flex w-fit items-center rounded-full bg-slate-200 px-3 py-1 text-xs font-semibold uppercase tracking-wide text-slate-700">
                  {appointment.status}
                </span>
                {/* Placeholder for future actions (confirm, complete, etc.) */}
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}

