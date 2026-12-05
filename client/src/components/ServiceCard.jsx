import Tilt from 'react-parallax-tilt';
import { Link } from 'react-router-dom';

export default function ServiceCard({ s }) {
  return (
    <Tilt
      tiltMaxAngleX={8}
      tiltMaxAngleY={8}
      glareEnable
      glareMaxOpacity={0.15}
      scale={1.03}
      transitionSpeed={800}
    >
      <div className='glass p-6 h-full flex flex-col'>
        <div className='text-4xl mb-3'>{s.icon || '✨'}</div>

        <h3 className='text-lg font-bold'>{s.name}</h3>

        <p className='text-slate-400 text-sm flex-1 mt-1'>
          {s.description}
        </p>

        <div className='flex items-center justify-between mt-5'>
          <span className='font-bold'>
            ₹{s.price}{' '}
            <span className='text-slate-400 text-xs font-normal'>
              {s.durationMins} min
            </span>
          </span>

          <Link to={`/book/${s._id}`} className='btn btn-primary'>
            Book
          </Link>
        </div>
      </div>
    </Tilt>
  );
}
