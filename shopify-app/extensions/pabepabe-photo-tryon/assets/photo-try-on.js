(() => {
  const ROOT_SELECTOR = '[data-pb-tryon]';
  const MAX_FILE_BYTES = 20 * 1024 * 1024;
  const MAX_DATA_URL_CHARS = 3_800_000;

  const wait = (ms) => new Promise((resolve) => window.setTimeout(resolve, ms));

  function stopStream(stream) {
    stream?.getTracks().forEach((track) => track.stop());
  }

  function blobToDataUrl(blob) {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => resolve(String(reader.result));
      reader.onerror = () => reject(new Error('This photo could not be read. Please try another image.'));
      reader.readAsDataURL(blob);
    });
  }

  async function preparePhoto(blob) {
    if (!blob.type.startsWith('image/')) {
      throw new Error('Please choose a JPG, PNG or WebP image.');
    }
    if (blob.size > MAX_FILE_BYTES) {
      throw new Error('This photo is too large. Please choose an image under 20 MB.');
    }

    let bitmap;
    try {
      bitmap = await createImageBitmap(blob);
    } catch {
      throw new Error('This image could not be opened. Please use JPG, PNG or WebP.');
    }

    try {
      const scale = Math.min(1, 1440 / Math.max(bitmap.width, bitmap.height));
      const canvas = document.createElement('canvas');
      canvas.width = Math.max(1, Math.round(bitmap.width * scale));
      canvas.height = Math.max(1, Math.round(bitmap.height * scale));
      const context = canvas.getContext('2d');
      if (!context) throw new Error('Your browser could not prepare this photo.');
      context.drawImage(bitmap, 0, 0, canvas.width, canvas.height);

      let quality = 0.84;
      let output = await new Promise((resolve, reject) => {
        canvas.toBlob((value) => value ? resolve(value) : reject(new Error('This photo could not be compressed.')), 'image/jpeg', quality);
      });
      while (output.size > 2.7 * 1024 * 1024 && quality > 0.52) {
        quality -= 0.08;
        output = await new Promise((resolve, reject) => {
          canvas.toBlob((value) => value ? resolve(value) : reject(new Error('This photo could not be compressed.')), 'image/jpeg', quality);
        });
      }
      if (output.size > 2.7 * 1024 * 1024) {
        throw new Error('This photo is still too large. Please choose a smaller image.');
      }
      const dataUrl = await blobToDataUrl(output);
      if (dataUrl.length > MAX_DATA_URL_CHARS) {
        throw new Error('This photo is still too large. Please choose a smaller image.');
      }
      return dataUrl;
    } finally {
      bitmap.close();
    }
  }

  class PabePabePhotoTryOn {
    constructor(root) {
      this.root = root;
      this.dialog = root.querySelector('[data-pb-dialog]');
      this.video = root.querySelector('[data-pb-video]');
      this.photoImage = root.querySelector('[data-pb-photo]');
      this.empty = root.querySelector('[data-pb-empty]');
      this.progress = root.querySelector('[data-pb-progress]');
      this.progressCopy = root.querySelector('[data-pb-progress-copy]');
      this.error = root.querySelector('[data-pb-error]');
      this.file = root.querySelector('[data-pb-file]');
      this.cameraButton = root.querySelector('[data-pb-camera]');
      this.uploadButton = root.querySelector('[data-pb-upload]');
      this.captureButton = root.querySelector('[data-pb-capture]');
      this.cameraCancelButton = root.querySelector('[data-pb-camera-cancel]');
      this.consentWrap = root.querySelector('[data-pb-consent-wrap]');
      this.consent = root.querySelector('[data-pb-consent]');
      this.generateButton = root.querySelector('[data-pb-generate]');
      this.actions = root.querySelector('[data-pb-actions]');
      this.resultActions = root.querySelector('[data-pb-result-actions]');
      this.download = root.querySelector('[data-pb-download]');
      this.variantLabel = root.querySelector('[data-pb-variant]');
      this.productImage = root.dataset.productImage || '';
      this.productTitle = root.dataset.productTitle || 'Selected piece';
      this.proxyBase = root.dataset.proxyBase || '/apps/pabepabe-photo-tryon';
      this.stream = null;
      this.photo = null;
      this.result = null;
      this.busy = false;
      this.instancesBound = false;
      this.variantMap = this.readVariantMap();
      this.returnFocus = null;
      this.bind();
    }

    readVariantMap() {
      try {
        const json = this.root.querySelector('[data-pb-variants]')?.textContent || '[]';
        const variants = JSON.parse(json);
        return new Map(variants.map((variant) => [String(variant.id), variant]));
      } catch {
        return new Map();
      }
    }

    bind() {
      this.root.querySelector('[data-pb-open]')?.addEventListener('click', () => this.open());
      this.root.querySelectorAll('[data-pb-close]').forEach((button) => {
        button.addEventListener('click', () => this.close());
      });
      this.dialog?.addEventListener('click', (event) => {
        if (event.target === this.dialog) this.close();
      });
      this.dialog?.addEventListener('cancel', (event) => {
        event.preventDefault();
        this.close();
      });
      this.dialog?.addEventListener('close', () => this.reset());
      this.cameraButton?.addEventListener('click', () => this.openCamera());
      this.uploadButton?.addEventListener('click', () => this.file?.click());
      this.captureButton?.addEventListener('click', () => this.capturePhoto());
      this.cameraCancelButton?.addEventListener('click', () => this.closeCamera());
      this.file?.addEventListener('change', (event) => this.handleFile(event));
      this.consent?.addEventListener('change', () => this.syncConsent());
      this.generateButton?.addEventListener('click', () => this.generate());
      this.root.querySelector('[data-pb-again]')?.addEventListener('click', () => this.startAgain());

      document.addEventListener('change', (event) => {
        const target = event.target;
        if (!(target instanceof HTMLInputElement || target instanceof HTMLSelectElement)) return;
        if (target.name !== 'id' || !target.value) return;
        const variant = this.variantMap.get(String(target.value));
        if (variant) this.selectVariant(variant);
      });
      const handleVariantEvent = (event) => {
        const variantId = event.detail?.variant?.id ?? event.detail?.id;
        const variant = this.variantMap.get(String(variantId));
        if (variant) this.selectVariant(variant);
      };
      document.addEventListener('shopify:variant-change', handleVariantEvent);
      document.addEventListener('variant:change', handleVariantEvent);
      document.addEventListener('product:variant-change', handleVariantEvent);
    }

    selectVariant(variant) {
      if (this.busy) return;
      this.productImage = variant.image || '';
      if (this.variantLabel) this.variantLabel.textContent = variant.title || '';
      if (this.productImage) this.clearError();
      this.syncConsent();
    }

    open() {
      this.returnFocus = document.activeElement;
      this.dialog.showModal();
      if (!this.productImage) {
        this.showError('A matching product photo is not available for this colour. Choose another finish or contact the studio.');
      }
      this.cameraButton?.focus();
    }

    close() {
      if (this.dialog?.open) this.dialog.close();
      else this.reset();
    }

    closeCamera() {
      stopStream(this.stream);
      this.stream = null;
      if (this.video) {
        this.video.pause();
        this.video.srcObject = null;
        this.video.hidden = true;
      }
      if (this.captureButton) this.captureButton.hidden = true;
      if (this.cameraCancelButton) this.cameraCancelButton.hidden = true;
      if (this.cameraButton) this.cameraButton.hidden = false;
      if (this.uploadButton) this.uploadButton.hidden = false;
      this.showPreview();
    }

    async openCamera() {
      this.clearError();
      if (!navigator.mediaDevices?.getUserMedia) {
        this.showError('Camera capture is not available in this browser. Please upload a photo instead.');
        return;
      }
      try {
        this.stream = await navigator.mediaDevices.getUserMedia({
          video: { facingMode: 'user', width: { ideal: 1600 }, height: { ideal: 1200 } },
          audio: false,
        });
        this.video.srcObject = this.stream;
        this.video.hidden = false;
        this.empty.hidden = true;
        this.photoImage.hidden = true;
        this.cameraButton.hidden = true;
        this.uploadButton.hidden = true;
        this.captureButton.hidden = false;
        this.cameraCancelButton.hidden = false;
        await this.video.play();
      } catch {
        this.closeCamera();
        this.showError('Camera permission was not granted or no camera was found. You can upload a photo instead.');
      }
    }

    async capturePhoto() {
      if (!this.video?.videoWidth) {
        this.showError('The camera is not ready yet. Please try again.');
        return;
      }
      const canvas = document.createElement('canvas');
      const scale = Math.min(1, 1440 / Math.max(this.video.videoWidth, this.video.videoHeight));
      canvas.width = Math.round(this.video.videoWidth * scale);
      canvas.height = Math.round(this.video.videoHeight * scale);
      const context = canvas.getContext('2d');
      if (!context) {
        this.showError('Your browser could not capture this photo.');
        return;
      }
      context.drawImage(this.video, 0, 0, canvas.width, canvas.height);
      const blob = await new Promise((resolve) => canvas.toBlob(resolve, 'image/jpeg', 0.84));
      if (!blob) {
        this.showError('Your browser could not capture this photo.');
        return;
      }
      try {
        this.setPhoto(await preparePhoto(blob));
      } catch (error) {
        this.showError(error.message || 'Could not prepare this photo.');
      }
    }

    async handleFile(event) {
      const file = event.target.files?.[0];
      event.target.value = '';
      if (!file) return;
      this.clearError();
      try {
        this.setPhoto(await preparePhoto(file));
      } catch (error) {
        this.showError(error.message || 'This photo could not be prepared.');
      }
    }

    setPhoto(value) {
      this.closeCamera();
      this.photo = value;
      this.result = null;
      this.photoImage.src = value;
      this.photoImage.alt = 'Your selected photo';
      this.photoImage.hidden = false;
      this.empty.hidden = true;
      this.actions.hidden = false;
      this.resultActions.hidden = true;
      this.consentWrap.hidden = false;
      this.consent.checked = false;
      this.syncConsent();
      this.clearError();
    }

    showPreview() {
      if (this.result) {
        this.photoImage.src = this.result;
        this.photoImage.alt = `AI-generated photo with ${this.productTitle}`;
        this.photoImage.hidden = false;
        this.empty.hidden = true;
      } else if (this.photo) {
        this.photoImage.src = this.photo;
        this.photoImage.alt = 'Your selected photo';
        this.photoImage.hidden = false;
        this.empty.hidden = true;
      } else if (!this.stream) {
        this.photoImage.hidden = true;
        this.empty.hidden = false;
      }
    }

    syncConsent() {
      if (this.generateButton) {
        this.generateButton.disabled = !this.photo || !this.productImage || !this.consent?.checked || this.busy;
      }
    }

    showProgress(copy) {
      this.progressCopy.textContent = copy;
      this.progress.hidden = false;
      this.actions.hidden = true;
      this.consentWrap.hidden = true;
      this.busy = true;
      this.syncConsent();
    }

    hideProgress() {
      this.progress.hidden = true;
      this.busy = false;
    }

    showError(message) {
      this.error.textContent = message;
      this.error.hidden = false;
    }

    clearError() {
      this.error.textContent = '';
      this.error.hidden = true;
    }

    async generate() {
      if (!this.photo || !this.consent.checked || !this.productImage || this.busy) return;
      this.clearError();
      this.showProgress('Sending your photo securely for processing…');

      try {
        const start = await fetch(`${this.proxyBase}/try-on`, {
          method: 'POST',
          credentials: 'same-origin',
          headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
          cache: 'no-store',
          body: JSON.stringify({
            modelImage: this.photo,
            productImage: this.productImage,
            consent: true,
            nonce: crypto.randomUUID(),
          }),
        });
        const startData = await start.json().catch(() => ({}));
        if (!start.ok || typeof startData.id !== 'string' || typeof startData.jobToken !== 'string') {
          throw new Error(startData.error || 'Photo try-on is unavailable right now.');
        }

        this.showProgress('Creating your photo…');
        const deadline = Date.now() + 90_000;
        while (Date.now() < deadline) {
          await wait(2200);
          const statusUrl = new URL(`${this.proxyBase}/status`, window.location.origin);
          statusUrl.searchParams.set('id', startData.id);
          statusUrl.searchParams.set('token', startData.jobToken);
          const response = await fetch(statusUrl, {
            credentials: 'same-origin',
            headers: { Accept: 'application/json' },
            cache: 'no-store',
          });
          const data = await response.json().catch(() => ({}));
          if (!response.ok) throw new Error(data.error || 'Could not retrieve the generated photo.');
          if (data.status === 'completed' && typeof data.image === 'string') {
            this.result = data.image;
            this.photoImage.src = this.result;
            this.photoImage.alt = `AI-generated photo with ${this.productTitle}`;
            this.photoImage.hidden = false;
            this.empty.hidden = true;
            this.hideProgress();
            this.actions.hidden = true;
            this.resultActions.hidden = false;
            this.download.href = this.result;
            this.consentWrap.hidden = true;
            this.closeCamera();
            return;
          }
          if (data.status === 'failed') {
            throw new Error(data.error || 'The image could not be generated. Please try another photo.');
          }
          this.progressCopy.textContent = data.status === 'in_queue'
            ? 'Your photo is in the image queue…'
            : 'Creating your photo…';
        }
        throw new Error('This is taking longer than expected. Please try again.');
      } catch (error) {
        this.hideProgress();
        this.actions.hidden = false;
        this.consentWrap.hidden = !this.photo;
        this.syncConsent();
        this.showError(error.message || 'Photo try-on failed. Please try again.');
      }
    }

    startAgain() {
      this.reset();
    }

    reset() {
      this.closeCamera();
      this.photo = null;
      this.result = null;
      this.busy = false;
      this.photoImage.removeAttribute('src');
      this.photoImage.hidden = true;
      this.empty.hidden = false;
      this.progress.hidden = true;
      this.actions.hidden = false;
      this.resultActions.hidden = true;
      this.consentWrap.hidden = true;
      this.consent.checked = false;
      this.syncConsent();
      this.clearError();
      if (this.download) this.download.removeAttribute('href');
      if (this.returnFocus?.isConnected) this.returnFocus.focus();
    }
  }

  function initialise(context = document) {
    context.querySelectorAll?.(ROOT_SELECTOR).forEach((root) => {
      if (root.dataset.pbTryonReady === 'true') return;
      root.dataset.pbTryonReady = 'true';
      new PabePabePhotoTryOn(root);
    });
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', () => initialise());
  } else {
    initialise();
  }
  document.addEventListener('shopify:section:load', (event) => initialise(event.target));
})();
