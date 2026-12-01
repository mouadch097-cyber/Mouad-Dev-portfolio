if (typeof tsParticles !== "undefined") {
  tsParticles.load({
    id: "particles-js",
    options: {
      background: {
        color: {
          value: "transparent"
        }
      },
      fpsLimit: 60,
      particles: {
        number: {
          value: 45,
          density: {
            enable: true
          }
        },
        color: {
          value: ["#A855F7", "#FACC15", "#22C55E", "#FFFFFF"]
        },
        shape: {
          type: "circle"
        },
        opacity: {
          value: { min: 0.12, max: 0.45 }
        },
        size: {
          value: { min: 1, max: 2.6 }
        },
        links: {
          enable: false
        },
        move: {
          enable: true,
          speed: 0.55,
          direction: "top",
          random: true,
          straight: false,
          outModes: {
            default: "out"
          }
        }
      },
      interactivity: {
        events: {
          onHover: {
            enable: false
          },
          resize: true
        }
      },
      detectRetina: true
    }
  });
}
