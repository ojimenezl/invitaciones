import gsap from 'gsap';
import './invitationBoot.css';

const LINES = [
  'Hay un día que merece ser vivido',
  'Una historia empieza a desplegarse',
  'Te esperamos dentro',
];

/**
 * Opening sequence that feels like the invitation itself while content loads.
 * No “loading” copy: only invitation phrases and a soft seal motion.
 * The designed sequence always plays; if data is still arriving, phrases
 * continue gently until everything is ready.
 */
export class InvitationBoot {
  static async play(host: HTMLElement, dataReady: Promise<unknown>): Promise<void> {
    const root = document.createElement('div');
    root.className = 'invite-boot';
    root.setAttribute('aria-hidden', 'true');
    root.innerHTML = `
      <div class="invite-boot__glow"></div>
      <div class="invite-boot__paper">
        <p class="invite-boot__eyebrow">Nuestra boda</p>
        <div class="invite-boot__rule"></div>
        <p class="invite-boot__line"></p>
        <div class="invite-boot__seal">
          <span class="invite-boot__seal-ring"></span>
          <span class="invite-boot__seal-core"></span>
        </div>
      </div>
    `;
    host.replaceChildren(root);

    const paper = root.querySelector<HTMLElement>('.invite-boot__paper')!;
    const eyebrow = root.querySelector<HTMLElement>('.invite-boot__eyebrow')!;
    const rule = root.querySelector<HTMLElement>('.invite-boot__rule')!;
    const line = root.querySelector<HTMLElement>('.invite-boot__line')!;
    const seal = root.querySelector<HTMLElement>('.invite-boot__seal')!;

    line.textContent = LINES[0];

    gsap.set([eyebrow, rule, line, seal], { opacity: 0 });
    gsap.set(paper, { opacity: 0, y: 18, scale: 0.96 });
    gsap.set(seal, { scale: 0.72 });
    gsap.set(rule, { scaleX: 0.2 });

    let dataSettled = false;
    const tracked = dataReady.finally(() => {
      dataSettled = true;
    });

    const sequence = gsap.timeline();
    sequence
      .to(paper, { opacity: 1, y: 0, scale: 1, duration: 1.2, ease: 'power3.out' })
      .to(eyebrow, { opacity: 1, duration: 0.85, ease: 'power2.out' }, '-=0.45')
      .to(rule, { opacity: 1, scaleX: 1, duration: 0.85, ease: 'power2.out' }, '-=0.3')
      .to(line, { opacity: 1, duration: 1.05, ease: 'power2.out' }, '-=0.2')
      .to(seal, { opacity: 1, scale: 1, duration: 1.15, ease: 'back.out(1.4)' }, '-=0.4')
      .to({}, { duration: 1.85 }); // first phrase sits a beat longer

    for (let i = 1; i < LINES.length; i++) {
      sequence
        .to(line, { opacity: 0, y: -8, duration: 0.55, ease: 'power2.in' })
        .add(() => {
          line.textContent = LINES[i];
          gsap.set(line, { y: 10 });
        })
        .to(line, { opacity: 1, y: 0, duration: 0.8, ease: 'power2.out' })
        .to({}, { duration: 1.9 });
    }

    await new Promise<void>((resolve, reject) => {
      tracked.catch(reject);
      sequence.eventCallback('onComplete', () => {
        void (async () => {
          try {
            if (!dataSettled) {
              // Same invitation phrases only — no spinner, no “waiting” copy.
              let index = LINES.length - 1;
              while (!dataSettled) {
                const tick = await Promise.race([
                  tracked.then(() => 'ready' as const),
                  wait(2200).then(() => 'next' as const),
                ]);
                if (tick === 'ready') break;
                index = (index + 1) % LINES.length;
                await fadeLine(line, LINES[index]);
              }
              await tracked;
            } else {
              await tracked;
            }
            resolve();
          } catch (error) {
            reject(error);
          }
        })();
      });
    });

    await gsap.to(root, { opacity: 0, duration: 0.75, ease: 'power2.inOut' });
    root.remove();
  }
}

function wait(ms: number): Promise<void> {
  return new Promise((resolve) => window.setTimeout(resolve, ms));
}

async function fadeLine(element: HTMLElement, text: string): Promise<void> {
  await gsap.to(element, { opacity: 0, y: -6, duration: 0.35, ease: 'power2.in' });
  element.textContent = text;
  gsap.set(element, { y: 8 });
  await gsap.to(element, { opacity: 1, y: 0, duration: 0.5, ease: 'power2.out' });
}
