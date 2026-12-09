import { Link } from 'react-router';

const NotFound = ({ message = 'Esta página no existe.' }: { message?: string }) => (
  <div className="mx-auto max-w-md px-6 py-24 text-center animate-fade-up">
    <img src={`https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/official-artwork/54.png`} alt="Psyduck confundido" className="size-40 mx-auto animate-float" />
    <h1 className="mt-6 text-3xl font-extrabold">¡Ups!</h1>
    <p className="mt-2 text-white/60">{message}</p>
    <Link to="/" className="inline-block mt-8 glass-card rounded-full! px-6 py-3 font-semibold hover:bg-white/10 transition">
      Volver a la Pokédex
    </Link>
  </div>
);

export default NotFound;
