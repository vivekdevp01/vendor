import { stepsData } from "@/utils/stepCardData";
import { useEffect } from "react";
import { useSelector } from "react-redux";

export default function StepperCard() {
  const registerStep = useSelector((state) => state.utils.registerStep);

  useEffect(() => {
    console.log(registerStep);
  }, [registerStep]);

  return (
    <div className="w-full mt-5 relative">
      {/* Stepper */}
      <div className="relative space-y-6">
        {stepsData.map((step, index) => (
          <div key={index} className="relative flex items-start space-x-3">
            {/* Connector line */}
            {/* {index !== stepsData.length - 1 && (
              <div className="absolute left-[17px] top-9 w-[1px] h-10 bg-transparent"></div>
            )} */}
            {index !== stepsData.length - 1 && (
              <div
                style={{
                  height: index <= registerStep - 1 ? "40px" : "0px",
                }}
                className="absolute left-[17px] top-9 w-[1px] bg-[#fec0a7] transition-all duration-700 ease-in-out"
              ></div>
            )}

            {/* Icon container */}
            <div
              style={{
                color: index <= registerStep ? "white" : "#ff9166",
                backgroundColor:
                  index <= registerStep ? "#ff9166" : "transparent",
              }}
              className="relative flex items-center justify-center w-9 h-9 rounded-full text-sm transition-all duration-700 ease-in-out"
            >
              {step.icon}
            </div>

            {/* Step content */}
            <div>
              <h3 className="font-[500] text-sm">{step.title}</h3>
              <p className="text-xs text-gray-500">{step.description}</p>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
