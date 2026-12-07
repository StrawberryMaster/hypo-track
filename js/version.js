class VersionManager {
	constructor(elementId, prefix = 'v', number = '0.0') {
		this.element = document.getElementById(elementId);
		this.version = { prefix, number };
		this.modal = this.createModal();
		this.overlay = this.createOverlay();
		this.setupEventListeners();
		this.updateVersion();
	}

	createModal() {
		const modal = document.createElement('div');
		modal.className = 'changelog-modal';
		modal.innerHTML = `
            <button class="changelog-close" aria-label="Close changelog">×</button>
            <div class="content"></div>
        `;

		// preventing all events from bubbling up to the parent
		// we *really* don't want to mess with the map canvas while it's open
		['click', 'mousedown', 'mouseup', 'mousemove', 'wheel'].forEach(eventType => {
			modal.addEventListener(eventType, (e) => {
				e.stopPropagation();
			}, { passive: false });
		});

		return modal;
	}

	createOverlay() {
		const overlay = document.createElement('div');
		overlay.className = 'modal-overlay';
		document.body.appendChild(overlay);
		return overlay;
	}

	setupEventListeners() {
		if (!this.element) return;

		this.element.style.cursor = 'pointer';
		this.element.addEventListener('click', (e) => {
			e.preventDefault();
			this.showChangelog();
		});

		const closeModal = () => this.hideModal();

		this.overlay.addEventListener('click', closeModal);
		this.modal.querySelector('.changelog-close').addEventListener('click', closeModal);
		this.overlay.appendChild(this.modal);

		document.addEventListener('keydown', (e) => {
			if (e.key === 'Escape' && !this.overlay.hidden) {
				closeModal();
			}
		});
	}

	async showChangelog() {
		try {
			const response = await fetch('./changelog.txt');
			if (!response.ok) throw new Error('Request failed. See status:', response.status);

			const text = await response.text();
			const content = this.modal.querySelector('.content');
			content.innerHTML = `<div class="changelog-content">${text}</div>`;

			this.overlay.hidden = false;
			requestAnimationFrame(() => this.overlay.classList.add('visible'));
		} catch (err) {
			console.error('Failed to fetch changelog:', err);
		}
	}

	hideModal() {
		this.overlay.classList.remove('visible');
		this.overlay.hidden = true;
	}

	updateVersion() {
		if (this.element) {
			this.element.textContent = `${this.version.prefix}${this.version.number}`;
		}
	}

	setVersion(prefix, number) {
		this.version = { prefix, number };
		this.updateVersion();
	}
}

const versionManager = new VersionManager('version', HypoTrack.TITLE + ' v', HypoTrack.VERSION);