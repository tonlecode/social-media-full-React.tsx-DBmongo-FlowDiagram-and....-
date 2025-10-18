import cellcard from "../assets/cellcard.jpg";

const Sponsor = () => {
  return (
    <div className="bg-white dark:bg-gray-800 rounded-lg p-5">
      <h2>BELTIE</h2>
      <img src={cellcard} className="h-40 object-cover rounded-lg mt-2 " />
      <h5 className="mt-2 font-bold ">BELTEI</h5>
      <p className="mt-2">
        BELTEI International University offers scholarships as follows: <br />
        50% for BELTEI students (International Program) <br />
        30% for BELTEI students (National Program) <br />
        20% for the general public (National and International Programs) <br />
        30% for the general public (Faculty of Civil Aviation)
      </p>
    </div>
  );
};

export default Sponsor;
