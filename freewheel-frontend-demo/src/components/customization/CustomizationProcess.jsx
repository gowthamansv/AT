import { process } from "../../data/customization";

/* How a customization request works, step by step */
function CustomizationProcess() {
  return (
    <section className="cz-section cz-process" aria-labelledby="cz-process-title">
      <header className="cz-section-head" data-cz-reveal>
        <span className="cz-label">THE PROCESS / 003</span>
        <h2 id="cz-process-title">FROM IDEA TO MACHINE.</h2>
      </header>
      <ol className="cz-steps">
        {process.map((step) => (
          <li key={step.number} data-cz-reveal>
            <span className="cz-step-number">{step.number}</span>
            <h3>{step.title}</h3>
            <p>{step.text}</p>
          </li>
        ))}
      </ol>
    </section>
  );
}

export default CustomizationProcess;
