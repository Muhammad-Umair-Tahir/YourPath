const Button = ({title, place}: {title: string; place: string}) => {
  const handleClick = () => (window.location.href = "/mp/login");
  return (
    <>
      {/* Blue border animation overlay */}
      {place === "Navbar" ? (
        <button
          onClick={handleClick}
          className="group relative overflow-hidden rounded-full border border-amber-700 bg-transparent px-4 py-2 font-semibold text-amber-700 transition-colors hover:text-slate-800"
        >
          {/* Dark cream hover overlay */}
          <span className="absolute inset-0 -z-10 h-full w-0 bg-amber-100 transition-all duration-300 ease-out group-hover:w-full"></span>

          {title}
        </button>
      ) : (
        <button
          onClick={handleClick}
          className="group flex items-center justify-center gap-2 md:w-fit w-full overflow-hidden rounded-full border border-amber-700 
      bg-white px-6 py-3 text-xl font-semibold text-amber-700 transition-colors hover:bg-amber-100 hover:text-slate-800"
        >
          {title}
        </button>
      )}
    </>
  );
};

export default Button;
