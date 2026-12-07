// Input is state, not events: handlers write into this object, the update step reads it.
export class InputState {
  constructor(canvas) {
    this.canvas = canvas;
    this.mouseX = 0;
    this.mouseY = 0;
    this.mouseDown = false;
    // A click is consumed once by whoever reads it (readClick returns true once).
    this.clicked = false;
    this.clickX = 0;
    this.clickY = 0;
    this.keysPressed = new Set();
    this.touchMode = false;
    canvas.addEventListener('pointermove', (event) => {
      const rect = canvas.getBoundingClientRect();
      this.mouseX = ((event.clientX - rect.left) / rect.width) * canvas.width;
      this.mouseY = ((event.clientY - rect.top) / rect.height) * canvas.height;
    });
    canvas.addEventListener('pointerdown', (event) => {
      this.touchMode = event.pointerType === 'touch';
      const rect = canvas.getBoundingClientRect();
      this.mouseX = ((event.clientX - rect.left) / rect.width) * canvas.width;
      this.mouseY = ((event.clientY - rect.top) / rect.height) * canvas.height;
      this.mouseDown = true;
      this.clicked = true;
      this.clickX = this.mouseX;
      this.clickY = this.mouseY;
      event.preventDefault();
    });
    canvas.addEventListener('pointerup', () => {
      this.mouseDown = false;
    });
    canvas.addEventListener('pointerleave', () => {
      this.mouseDown = false;
    });
    window.addEventListener('keydown', (event) => {
      if (event.repeat) return;
      this.keysPressed.add(event.key);
    });
    window.addEventListener('blur', () => {
      this.mouseDown = false;
      this.keysPressed.clear();
    });
  }

  readClick() {
    if (!this.clicked) return null;
    this.clicked = false;
    return { x: this.clickX, y: this.clickY };
  }

  readKey(key) {
    if (!this.keysPressed.has(key)) return false;
    this.keysPressed.delete(key);
    return true;
  }

  clearClick() {
    this.clicked = false;
  }
}
