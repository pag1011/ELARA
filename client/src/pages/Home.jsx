import { lazy, Suspense } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  CalendarCheck,
  LayoutDashboard,
  BellRing,
} from 'lucide-react';

// Load the 3D hero only when needed to reduce the initial bundle size.
const Hero3D = lazy(() => import('../components/Hero3D'));

const features = [
  {
    icon: CalendarCheck,
    title: 'Real-time slots',
    text: 'See free slots instantly. No double bookings, ever.',
  },
  {
    icon: BellRing,
    title: 'Email confirmation',
    text: 'Every booking gets a confirmation email.',
  },
  {
    icon: LayoutDashboard,
    title: 'Owner dashboard',
    text: 'Track bookings, revenue and popular services.',
  },
];

export default function Home() {
  const show3D = window.innerWidth >= 768;

  return (
    <div className='max-w-6xl mx-auto px-4'>
      <section className='grid md:grid-cols-2 items-center gap-6 min-h-[75vh]'>
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7 }}
        >
          <h1 className='text-4xl md:text-6xl font-extrabold leading-tight'>
            Book your slot in seconds.
          </h1>

          <p className='mt-5 text-slate-300 text-lg max-w-md'>
            Choose a service, pick a time, and you are done. Built for salons,
            clinics and studios.
          </p>

          <div className='mt-8 flex gap-3'>
            <Link to='/services' className='btn btn-primary'>
              Book now
            </Link>
            <Link to='/login' className='btn glass'>
              Try the demo
            </Link>
          </div>
        </motion.div>

        <div className='h-[420px] hidden md:block'>
          {show3D && (
            <Suspense fallback={null}>
              <Hero3D />
            </Suspense>
          )}
        </div>
      </section>

      <section className='grid md:grid-cols-3 gap-5 pb-20'>
        {features.map(({ icon: Icon, title, text }, i) => (
          <motion.div
            key={title}
            className='glass p-6'
            initial={{ opacity: 0, y: 24 }}
            whileInView={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.1 }}
            viewport={{ once: true }}
          >
            <Icon className='text-violet-400' size={28} />
            <h3 className='font-bold text-lg mt-4'>{title}</h3>
            <p className='text-slate-400 mt-2'>{text}</p>
          </motion.div>
        ))}
      </section>
    </div>
  );
}
