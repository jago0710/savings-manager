export default function CardNew({click, value, visible}) {
  return (
    <div onClick={() => click(value)}
    className="bg-white font-[Trebuchet_MS] w-[313px] md:max-w-[313px] transition-all flex flex-col justify-center items-center ease-in h-[210px] md:h-[200px] duration-200 hover:scale-103 hover:border-gray-700 py-20 px-36 border-1 cursor-pointer border-dashed border-neutral-400 rounded-2xl">
      <p className="select-none text-neutral-400 text-center w-[313px]">Crear nueva tarjeta</p>
    </div>
  );
}
