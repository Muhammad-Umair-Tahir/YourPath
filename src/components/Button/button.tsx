const Button = ({title, place}: {title: string; place: string}) => {
  const handleClick = () => (window.location.href = "/mp/login");
  return (
    <>
      {/* Blue border animation overlay */}
      {place === "Navbar" ? (
        <button
          onClick={handleClick}
          className="group relative overflow-hidden rounded-full border border-[#7aa2d6] bg-transparent px-4 py-2 font-semibold text-[#7aa2d6] transition-colors hover:text-white"
        >
          {/* Dark cream hover overlay */}
          <span className="absolute inset-0 -z-10 h-full w-0 bg-[#6480a4] transition-all duration-300 ease-out group-hover:w-full"></span>

          {title}
        </button>
      ) : (
        <button
          onClick={handleClick}
          className="group flex items-center justify-center gap-2 md:w-fit w-full overflow-hidden rounded-full border border-[#7aa2d6]
      bg-white px-6 py-3 text-xl font-semibold text-[#7aa2d6] transition-colors hover:bg-[#728eb2] hover:text-white"
        >
          {title}
        </button>
      )}
    </>
  );
};

export default Button;
