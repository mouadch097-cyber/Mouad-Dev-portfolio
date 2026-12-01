// ========================================
// Contact Form Handler (Resend via Vercel Function)
// Mouad.Dev Portfolio
// ========================================

document.addEventListener("DOMContentLoaded", () => {
    const form = document.getElementById("contact-form");
    const status = document.getElementById("status");

    if (!form) return;

    form.addEventListener("submit", async function (e) {
        e.preventDefault();

        const button = form.querySelector('button[type="submit"]') || form.querySelector("button");
        const originalButtonText = button ? button.innerHTML : "Send Message 🚀";

        // Disable submit button while sending
        if (button) {
            button.disabled = true;
            button.innerHTML = "Sending... ⏳";
        }

        if (status) {
            status.style.color = "#FACC15";
            status.textContent = "Sending your message...";
        }

        const hpInput = form.querySelector('input[name="website"]');
        const formData = {
            name: form.name.value.trim(),
            email: form.email.value.trim(),
            subject: form.subject.value.trim(),
            message: form.message.value.trim(),
            website: hpInput ? hpInput.value.trim() : ""
        };

        try {
            const response = await fetch("/api/send", {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                    "Accept": "application/json"
                },
                body: JSON.stringify(formData)
            });

            const result = await response.json().catch(() => ({}));

            if (response.ok && result.success) {
                if (status) {
                    status.style.color = "#22C55E";
                    status.textContent = "✅ Message sent successfully!";
                    setTimeout(() => {
                        status.textContent = "";
                    }, 5000);
                }

                form.reset();
            } else {
                const safeMsg =
                    response.status === 429
                        ? "⏳ Too many requests. Please wait a few minutes and try again."
                        : result.error || "Failed to send message.";
                throw new Error(safeMsg);
            }
        } catch (error) {
            console.error("Contact submission notice:", error.message);

            if (status) {
                status.style.color = "#EF4444";
                status.textContent = `❌ ${error.message || "Failed to send message."}`;
            }
        } finally {
            if (button) {
                button.disabled = false;
                button.innerHTML = originalButtonText;
            }
        }
    });
});
