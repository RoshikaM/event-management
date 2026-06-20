/* ==========================================
   EVENTFLOW CORE APPLICATION SCRIPT
   ========================================== */

// 1. DEFAULT SEED DATA
const DEFAULT_EVENTS = [
    {
        id: '1',
        title: 'TechNexus 2026 Developer Summit',
        category: 'Conference',
        date: '2026-10-12',
        time: '09:00',
        location: 'Tech Center Hall A, San Francisco',
        speaker: 'Dr. Sarah Jenkins',
        cover: 'assets/technexus.png',
        description: 'TechNexus is the premier gathering for developers, architects, and tech enthusiasts. In 2026, we explore the intersection of Web Technologies, Distributed Systems, and Edge Computing. Join industry leaders for keynote speeches, hands-on labs, and networking sessions.',
        agenda: [
            { time: '09:00 AM', title: 'Opening Keynote: The Decentralized Web' },
            { time: '11:00 AM', title: 'Panel Discussion: Web Assembly & Edge Compute' },
            { time: '02:00 PM', title: 'Mastering Modern Javascript Performance' }
        ],
        rsvps: ['John Doe', 'Alice Smith', 'Bob Johnson', 'Emma Davis']
    },
    {
        id: '2',
        title: 'InnovateAI 2026 Summit',
        category: 'Conference',
        date: '2026-11-05',
        time: '10:00',
        location: 'Virtual (Zoom Conference)',
        speaker: 'Prof. Alan Turing',
        cover: 'assets/innovateai.png',
        description: 'Unleashing the next frontier of intelligence. InnovateAI 2026 brings together AI researchers, ethicists, and application developers. We will discuss Deep Learning advancements, NLP Breakthroughs, Generative Models, and Cognitive Robotics.',
        agenda: [
            { time: '10:00 AM', title: 'Keynote: Deep Learning & Large Multimodal Models' },
            { time: '01:00 PM', title: 'Generative AI Ethics and Regulations Panel' },
            { time: '03:30 PM', title: 'Harnessing AI in Software Engineering Workflows' }
        ],
        rsvps: ['Sophia Lee', 'Liam Carter', 'Ava Green']
    },
    {
        id: '3',
        title: 'DecoSummit 2026 Expo',
        category: 'Seminar',
        date: '2026-09-20',
        time: '08:30',
        location: 'Design Center, Milan',
        speaker: 'Marcus Aurelio',
        cover: 'assets/decosummit.png',
        description: 'DecoSummit showcases the future of living space design. Focusing on organic materials, sustainable architectural layouts, and interactive ambient illumination. Meet top interior designers and check out live product showcases.',
        agenda: [
            { time: '08:30 AM', title: 'Sustainable Architecture: Designing for Harmony' },
            { time: '11:30 AM', title: 'Ambient Lighting & Mood Spaces Showcase' },
            { time: '02:30 PM', title: 'Modern Minimalism in Compact Apartments' }
        ],
        rsvps: ['Olivia Brown', 'Noah Davis']
    },
    {
        id: '4',
        title: 'GlowFest 2026 Electro-Arts',
        category: 'Festival',
        date: '2026-08-15',
        time: '18:00',
        location: 'Sunset Beach Arena, Miami',
        speaker: 'DJ CyberNet',
        cover: 'assets/glowfest.png',
        description: 'Where electronic frequencies meet spectacular digital art. GlowFest combines holographic art installations, live electronic sets, and generative projection mapping across Sunset Beach. A truly multisensory festival experience.',
        agenda: [
            { time: '06:00 PM', title: 'Festival Gates Open & Hologram Art Installation Tour' },
            { time: '08:00 PM', title: 'Warm-up Set: DJ CyberNet' },
            { time: '10:00 PM', title: 'Main Stage Live: Generative Projection Mapping Concert' }
        ],
        rsvps: ['Chloe Miller', 'Daniel Wilson', 'Mia Garcia', 'Lucas Martinez', 'Ethan Robinson']
    }
];

// 2. INDEXEDDB CONTROLLER
const DB_NAME = 'EventFlowDB';
const DB_VERSION = 1;

class DBController {
    constructor() {
        this.db = null;
    }

    init() {
        return new Promise((resolve, reject) => {
            const request = indexedDB.open(DB_NAME, DB_VERSION);

            request.onerror = (e) => {
                console.error('IndexedDB open error:', e);
                reject(e);
            };

            request.onsuccess = (e) => {
                this.db = e.target.result;
                resolve(this.db);
            };

            request.onupgradeneeded = (e) => {
                const db = e.target.result;
                
                // Create events store
                if (!db.objectStoreNames.contains('events')) {
                    db.createObjectStore('events', { keyPath: 'id' });
                }

                // Create media store
                if (!db.objectStoreNames.contains('media')) {
                    db.createObjectStore('media', { keyPath: 'id', autoIncrement: true });
                }
            };
        }).then((db) => {
            // Seed default events if store is empty
            return this.seedDefaultEvents();
        });
    }

    seedDefaultEvents() {
        return new Promise((resolve, reject) => {
            const tx = this.db.transaction('events', 'readwrite');
            const store = tx.objectStore( 'events');
            const countRequest = store.count();

            countRequest.onsuccess = () => {
                if (countRequest.result === 0) {
                    // Store is empty, insert default events
                    console.log('Seeding default events into IndexedDB...');
                    DEFAULT_EVENTS.forEach(event => {
                        store.add(event);
                    });
                }
                resolve();
            };

            countRequest.onerror = (e) => reject(e);
        });
    }

    // Events Operations
    getAllEvents() {
        return new Promise((resolve, reject) => {
            const tx = this.db.transaction('events', 'readonly');
            const store = tx.objectStore('events');
            const request = store.getAll();

            request.onsuccess = () => resolve(request.result);
            request.onerror = (e) => reject(e);
        });
    }

    saveEvent(event) {
        return new Promise((resolve, reject) => {
            const tx = this.db.transaction('events', 'readwrite');
            const store = tx.objectStore('events');
            const request = store.put(event);

            request.onsuccess = () => resolve(event);
            request.onerror = (e) => reject(e);
        });
    }

    deleteEvent(id) {
        return new Promise((resolve, reject) => {
            const tx = this.db.transaction('events', 'readwrite');
            const store = tx.objectStore('events');
            const request = store.delete(id);

            request.onsuccess = () => resolve(id);
            request.onerror = (e) => reject(e);
        });
    }

    // Media Operations
    getAllMedia() {
        return new Promise((resolve, reject) => {
            const tx = this.db.transaction('media', 'readonly');
            const store = tx.objectStore('media');
            const request = store.getAll();

            request.onsuccess = () => resolve(request.result);
            request.onerror = (e) => reject(e);
        });
    }

    saveMedia(mediaItem) {
        return new Promise((resolve, reject) => {
            const tx = this.db.transaction('media', 'readwrite');
            const store = tx.objectStore('media');
            const request = store.add(mediaItem);

            request.onsuccess = (e) => {
                mediaItem.id = e.target.result;
                resolve(mediaItem);
            };
            request.onerror = (e) => reject(e);
        });
    }

    deleteMedia(id) {
        return new Promise((resolve, reject) => {
            const tx = this.db.transaction('media', 'readwrite');
            const store = tx.objectStore('media');
            const request = store.delete(id);

            request.onsuccess = () => resolve(id);
            request.onerror = (e) => reject(e);
        });
    }
}

// 3. APPLICATION STATE & ROUTING
class App {
    constructor() {
        this.db = new DBController();
        this.events = [];
        this.media = [];
        
        // Settings
        this.currentUser = 'Alex Morgan'; // Simulated logged-in user
        this.activeView = 'dashboard';
        
        // Lightbox Navigation Context
        this.filteredMediaList = [];
        this.currentLightboxIndex = -1;

        // DOM elements cache
        this.dom = {
            themeCheckbox: document.getElementById('theme-checkbox'),
            navLinks: document.querySelectorAll('.nav-link'),
            viewPanes: document.querySelectorAll('.view-pane'),
            viewTitle: document.getElementById('view-title'),
            viewSubtitle: document.getElementById('view-subtitle'),
            globalSearch: document.getElementById('global-search'),
            headerCreateBtn: document.getElementById('header-create-btn'),
            
            // Dashboard Panel
            statTotalEvents: document.getElementById('stat-total-events'),
            statTotalConferences: document.getElementById('stat-total-conferences'),
            statTotalRSVPs: document.getElementById('stat-total-rsvps'),
            statTotalMedia: document.getElementById('stat-total-media'),
            featuredEventContainer: document.getElementById('featured-event-container'),
            recentRegistrationsContainer: document.getElementById('recent-registrations-container'),
            viewAllEventsLink: document.getElementById('view-all-events-link'),
            
            // Events List Panel
            categoryChips: document.getElementById('category-chips'),
            eventSort: document.getElementById('event-sort'),
            eventsGridContainer: document.getElementById('events-grid-container'),
            
            // Media Vault Panel
            mediaEventFilter: document.getElementById('media-event-filter'),
            mediaUploadZone: document.getElementById('media-upload-zone'),
            mediaFileInput: document.getElementById('media-file-input'),
            browseMediaBtn: document.getElementById('browse-media-btn'),
            galleryCountLabel: document.getElementById('gallery-count'),
            galleryFilterChips: document.querySelector('.gallery-filter-chips'),
            mediaGridContainer: document.getElementById('media-grid-container'),
            
            // Event Creator Panel
            eventForm: document.getElementById('event-form'),
            eventId: document.getElementById('event-id'),
            eventTitle: document.getElementById('event-title'),
            eventCategory: document.getElementById('event-category'),
            eventSpeaker: document.getElementById('event-speaker'),
            eventDate: document.getElementById('event-date'),
            eventTime: document.getElementById('event-time'),
            eventLocation: document.getElementById('event-location'),
            eventDescription: document.getElementById('event-description'),
            tabBtnPresets: document.getElementById('tab-btn-presets'),
            tabBtnCustom: document.getElementById('tab-btn-custom'),
            presetsContainer: document.getElementById('presets-container'),
            customCoverUpload: document.getElementById('custom-cover-upload'),
            coverFileInput: document.getElementById('cover-file-input'),
            coverDropZone: document.getElementById('cover-drop-zone'),
            coverFileName: document.getElementById('cover-file-name'),
            addAgendaItemBtn: document.getElementById('add-agenda-item-btn'),
            agendaItemsContainer: document.getElementById('agenda-items-container'),
            cancelEventBtn: document.getElementById('cancel-event-btn'),
            submitEventBtn: document.getElementById('submit-event-btn'),
            formTitle: document.getElementById('form-title'),
            formDesc: document.getElementById('form-desc'),
            
            // Event Details Modal
            eventDetailsModal: document.getElementById('event-details-modal'),
            closeEventModalBtn: document.getElementById('close-event-modal-btn'),
            modalCoverImg: document.getElementById('modal-cover-img'),
            modalEventCategory: document.getElementById('modal-event-category'),
            modalEventTitle: document.getElementById('modal-event-title'),
            modalEventDate: document.getElementById('modal-event-date'),
            modalEventTime: document.getElementById('modal-event-time'),
            modalEventLocation: document.getElementById('modal-event-location'),
            modalEventDesc: document.getElementById('modal-event-desc'),
            modalAgendaList: document.getElementById('modal-agenda-list'),
            modalEventSpeaker: document.getElementById('modal-event-speaker'),
            modalRsvpCount: document.getElementById('modal-rsvp-count'),
            modalRsvpAvatars: document.getElementById('modal-rsvp-avatars'),
            modalRegisterBtn: document.getElementById('modal-register-btn'),
            modalEditEventBtn: document.getElementById('modal-edit-event-btn'),
            modalDeleteEventBtn: document.getElementById('modal-delete-event-btn'),
            
            // Media Lightbox Modal
            mediaLightboxModal: document.getElementById('media-lightbox-modal'),
            closeLightboxBtn: document.getElementById('close-lightbox-btn'),
            lightboxMediaHolder: document.getElementById('lightbox-media-holder'),
            lightboxMediaTitle: document.getElementById('lightbox-media-title'),
            lightboxEventName: document.getElementById('lightbox-event-name'),
            lightboxFileType: document.getElementById('lightbox-file-type'),
            lightboxUploadDate: document.getElementById('lightbox-upload-date'),
            lightboxDownloadBtn: document.getElementById('lightbox-download-btn'),
            lightboxDeleteBtn: document.getElementById('lightbox-delete-btn'),
            lightboxPrevBtn: document.getElementById('lightbox-prev-btn'),
            lightboxNextBtn: document.getElementById('lightbox-next-btn'),

            // Mobile Responsive Elements
            mobileToggleBtn: document.getElementById('mobile-toggle-btn'),
            mobileCloseBtn: document.getElementById('mobile-close-btn'),
            sidebar: document.querySelector('.sidebar')
        };

        this.customCoverFile = null; // Temp file storage for creation cover
    }

    async init() {
        try {
            await this.db.init();
            await this.loadData();
            
            this.setupEventListeners();
            this.handleRouting();
            this.renderDashboard();
            this.populateMediaFilters();
            
            console.log('EventFlow Application Initialized successfully.');
        } catch (error) {
            console.error('Failed to initialize application:', error);
        }
    }

    async loadData() {
        this.events = await this.db.getAllEvents();
        this.media = await this.db.getAllMedia();
    }

    // 4. ROUTING & NAVIGATION
    setupEventListeners() {
        // Sidebar View Routing
        this.dom.navLinks.forEach(link => {
            link.addEventListener('click', (e) => {
                e.preventDefault();
                const view = link.getAttribute('data-view');
                window.location.hash = view;
                this.closeMobileSidebar();
            });
        });

        window.addEventListener('hashchange', () => this.handleRouting());

        // Header Quick Create
        this.dom.headerCreateBtn.addEventListener('click', () => {
            this.resetEventForm();
            window.location.hash = 'create';
        });

        // Global Search
        this.dom.globalSearch.addEventListener('input', () => {
            if (this.activeView === 'events') {
                this.renderEventsGrid();
            } else if (this.activeView === 'media') {
                this.renderMediaGallery();
            } else if (this.activeView === 'dashboard') {
                // Redirect to events to show search results
                window.location.hash = 'events';
                // Transfer search value
                setTimeout(() => {
                    this.renderEventsGrid();
                }, 100);
            }
        });

        // Theme Toggle Switcher
        this.dom.themeCheckbox.addEventListener('change', () => {
            if (this.dom.themeCheckbox.checked) {
                document.body.className = 'dark-theme';
            } else {
                document.body.className = 'light-theme';
            }
        });

        // Category Filter Chips
        const chips = this.dom.categoryChips.querySelectorAll('.chip');
        chips.forEach(chip => {
            chip.addEventListener('click', () => {
                chips.forEach(c => c.classList.remove('active'));
                chip.classList.add('active');
                this.renderEventsGrid();
            });
        });

        // Event Sort Selector
        this.dom.eventSort.addEventListener('change', () => {
            this.renderEventsGrid();
        });

        // Media Event Selector
        this.dom.mediaEventFilter.addEventListener('change', () => {
            this.renderMediaGallery();
        });

        // Media Type Filter Chips
        const mediaChips = this.dom.galleryFilterChips.querySelectorAll('.chip-sm');
        mediaChips.forEach(chip => {
            chip.addEventListener('click', () => {
                mediaChips.forEach(c => c.classList.remove('active'));
                chip.classList.add('active');
                this.renderMediaGallery();
            });
        });

        // Media upload buttons & dragover
        this.dom.browseMediaBtn.addEventListener('click', () => {
            this.dom.mediaFileInput.click();
        });

        this.dom.mediaFileInput.addEventListener('change', (e) => {
            this.handleMediaUpload(e.target.files);
        });

        this.dom.mediaUploadZone.addEventListener('dragover', (e) => {
            e.preventDefault();
            this.dom.mediaUploadZone.classList.add('dragover');
        });

        this.dom.mediaUploadZone.addEventListener('dragleave', () => {
            this.dom.mediaUploadZone.classList.remove('dragover');
        });

        this.dom.mediaUploadZone.addEventListener('drop', (e) => {
            e.preventDefault();
            this.dom.mediaUploadZone.classList.remove('dragover');
            if (e.dataTransfer.files.length > 0) {
                this.handleMediaUpload(e.dataTransfer.files);
            }
        });

        // Create Event Form - cover selector tabs
        this.dom.tabBtnPresets.addEventListener('click', () => {
            this.dom.tabBtnPresets.classList.add('active');
            this.dom.tabBtnCustom.classList.remove('active');
            this.dom.presetsContainer.classList.remove('hidden');
            this.dom.customCoverUpload.classList.add('hidden');
            this.customCoverFile = null;
        });

        this.dom.tabBtnCustom.addEventListener('click', () => {
            this.dom.tabBtnCustom.classList.add('active');
            this.dom.tabBtnPresets.classList.remove('active');
            this.dom.presetsContainer.classList.add('hidden');
            this.dom.customCoverUpload.classList.remove('hidden');
        });

        this.dom.coverDropZone.addEventListener('click', () => {
            this.dom.coverFileInput.click();
        });

        this.dom.coverFileInput.addEventListener('change', (e) => {
            if (e.target.files.length > 0) {
                this.handleCustomCoverSelect(e.target.files[0]);
            }
        });

        this.dom.coverDropZone.addEventListener('dragover', (e) => {
            e.preventDefault();
            this.dom.coverDropZone.classList.add('dragover');
        });

        this.dom.coverDropZone.addEventListener('dragleave', () => {
            this.dom.coverDropZone.classList.remove('dragover');
        });

        this.dom.coverDropZone.addEventListener('drop', (e) => {
            e.preventDefault();
            this.dom.coverDropZone.classList.remove('dragover');
            if (e.dataTransfer.files.length > 0) {
                this.handleCustomCoverSelect(e.dataTransfer.files[0]);
            }
        });

        // Agenda item buttons
        this.dom.addAgendaItemBtn.addEventListener('click', () => {
            this.addAgendaRow();
        });

        // Form buttons
        this.dom.eventForm.addEventListener('submit', (e) => this.handleEventFormSubmit(e));
        this.dom.cancelEventBtn.addEventListener('click', () => {
            this.resetEventForm();
            window.location.hash = 'events';
        });

        // Modals close buttons
        this.dom.closeEventModalBtn.addEventListener('click', () => {
            this.dom.eventDetailsModal.classList.remove('active');
        });
        
        this.dom.closeLightboxBtn.addEventListener('click', () => {
            this.closeLightbox();
        });

        // Lightbox navigation
        this.dom.lightboxPrevBtn.addEventListener('click', () => this.navigateLightbox(-1));
        this.dom.lightboxNextBtn.addEventListener('click', () => this.navigateLightbox(1));

        // Lightbox Keyboard Shortcuts
        document.addEventListener('keydown', (e) => {
            if (this.dom.mediaLightboxModal.classList.contains('active')) {
                if (e.key === 'Escape') this.closeLightbox();
                if (e.key === 'ArrowLeft') this.navigateLightbox(-1);
                if (e.key === 'ArrowRight') this.navigateLightbox(1);
            } else if (this.dom.eventDetailsModal.classList.contains('active')) {
                if (e.key === 'Escape') this.dom.eventDetailsModal.classList.remove('active');
            }
        });

        // Responsive drawer buttons
        this.dom.mobileToggleBtn.addEventListener('click', () => {
            this.dom.sidebar.classList.add('active');
        });

        this.dom.mobileCloseBtn.addEventListener('click', () => {
            this.closeMobileSidebar();
        });

        // Click outside modals to close
        this.dom.eventDetailsModal.addEventListener('click', (e) => {
            if (e.target === this.dom.eventDetailsModal) {
                this.dom.eventDetailsModal.classList.remove('active');
            }
        });

        this.dom.mediaLightboxModal.addEventListener('click', (e) => {
            if (e.target === this.dom.mediaLightboxModal) {
                this.closeLightbox();
            }
        });

        this.dom.viewAllEventsLink.addEventListener('click', (e) => {
            e.preventDefault();
            window.location.hash = 'events';
        });
    }

    closeMobileSidebar() {
        this.dom.sidebar.classList.remove('active');
    }

    handleRouting() {
        const hash = window.location.hash.substring(1) || 'dashboard';
        this.activeView = hash;

        // Update nav links active class
        this.dom.navLinks.forEach(link => {
            if (link.getAttribute('data-view') === hash) {
                link.classList.add('active');
            } else {
                link.classList.remove('active');
            }
        });

        // Update view panes
        this.dom.viewPanes.forEach(pane => {
            if (pane.id === `${hash}-view`) {
                pane.classList.add('active');
            } else {
                pane.classList.remove('active');
            }
        });

        // Update header headers
        switch(hash) {
            case 'dashboard':
                this.dom.viewTitle.innerText = 'Dashboard';
                this.dom.viewSubtitle.innerText = 'Welcome back, Alex. Here is your overview.';
                this.renderDashboard();
                break;
            case 'events':
                this.dom.viewTitle.innerText = 'Explore Events';
                this.dom.viewSubtitle.innerText = 'Discover, filter, and register for upcoming conferences and meetups.';
                this.renderEventsGrid();
                break;
            case 'media':
                this.dom.viewTitle.innerText = 'Media Vault';
                this.dom.viewSubtitle.innerText = 'Photos and videos captured during conferences and events.';
                this.renderMediaGallery();
                break;
            case 'create':
                // Creating new or editing
                const isEditing = this.dom.eventId.value !== '';
                this.dom.viewTitle.innerText = isEditing ? 'Edit Event' : 'Create Event';
                this.dom.viewSubtitle.innerText = isEditing ? 'Modify your event details, schedule, or media cover.' : 'Set up a new event, program schedule, and custom covers.';
                if (!isEditing) {
                    this.resetEventForm();
                }
                break;
        }
    }

    // 5. VIEW RENDERING FUNCTIONS
    renderDashboard() {
        const eventCount = this.events.length;
        const confCount = this.events.filter(e => e.category === 'Conference').length;
        const mediaCount = this.media.length;
        const totalRSVPs = this.events.reduce((sum, e) => sum + (e.rsvps ? e.rsvps.length : 0), 0);

        // Stats Cards Numbers
        this.dom.statTotalEvents.innerText = eventCount;
        this.dom.statTotalConferences.innerText = confCount;
        this.dom.statTotalRSVPs.innerText = totalRSVPs;
        this.dom.statTotalMedia.innerText = mediaCount;

        // Featured Event Rendering (Earliest upcoming event)
        const sortedUpcoming = [...this.events].sort((a, b) => new Date(a.date) - new Date(b.date));
        const featuredEvent = sortedUpcoming[0];

        const container = this.dom.featuredEventContainer;
        if (featuredEvent) {
            // Check if cover is blob or path
            let coverSrc = featuredEvent.cover;
            if (featuredEvent.coverFileBlob) {
                coverSrc = URL.createObjectURL(featuredEvent.coverFileBlob);
            }

            const rsvpCount = featuredEvent.rsvps ? featuredEvent.rsvps.length : 0;
            const rsvpStr = rsvpCount === 1 ? '1 RSVP' : `${rsvpCount} RSVPs`;

            container.innerHTML = `
                <div class="featured-img-container" style="background-image: url('${coverSrc}');">
                    <div class="featured-img-overlay"></div>
                    <span class="badge badge-primary featured-cat-tag">${featuredEvent.category}</span>
                </div>
                <div class="featured-details">
                    <h3 class="featured-title">${featuredEvent.title}</h3>
                    <div class="featured-meta-row">
                        <span><i class='bx bx-calendar'></i> ${this.formatDate(featuredEvent.date)}</span>
                        <span><i class='bx bx-time'></i> ${this.formatTime(featuredEvent.time)}</span>
                        <span><i class='bx bx-map'></i> ${featuredEvent.location}</span>
                    </div>
                    <p class="featured-desc">${featuredEvent.description}</p>
                    <div class="featured-footer">
                        <div class="featured-speaker">
                            <div class="speaker-icon"><i class='bx bx-user'></i></div>
                            <span class="speaker-name">${featuredEvent.speaker}</span>
                        </div>
                        <button class="btn btn-secondary btn-sm" id="dashboard-featured-details-btn" data-id="${featuredEvent.id}">
                            More Details
                        </button>
                    </div>
                </div>
            `;

            document.getElementById('dashboard-featured-details-btn').addEventListener('click', () => {
                this.openEventDetails(featuredEvent.id);
            });
        } else {
            container.innerHTML = `<div class="loading-placeholder">No events found. Click "Create Event" to get started.</div>`;
        }

        // Recent Registrations Rendering
        const registrationsContainer = this.dom.recentRegistrationsContainer;
        
        // Aggregate all RSVPs across events
        let allRegistrations = [];
        this.events.forEach(event => {
            if (event.rsvps) {
                event.rsvps.forEach(username => {
                    allRegistrations.push({
                        username,
                        eventTitle: event.title,
                        eventId: event.id,
                        // Simulated dates or default sequence
                        date: event.date 
                    });
                });
            }
        });

        // Sort by date (mocking recent)
        allRegistrations.sort((a, b) => new Date(b.date) - new Date(a.date));
        
        // Take top 5
        const recent = allRegistrations.slice(0, 5);

        if (recent.length > 0) {
            registrationsContainer.innerHTML = recent.map(reg => {
                const seed = encodeURIComponent(reg.username);
                return `
                    <div class="reg-item">
                        <div class="reg-user-info">
                            <img src="https://api.dicebear.com/7.x/initials/svg?seed=${seed}" alt="User Avatar" class="avatar" style="width: 32px; height: 32px;">
                            <div class="reg-details">
                                <span class="reg-name">${reg.username}</span>
                                <span class="reg-event-title">${reg.eventTitle}</span>
                            </div>
                        </div>
                        <span class="reg-status-badge status-active">Registered</span>
                    </div>
                `;
            }).join('');
        } else {
            registrationsContainer.innerHTML = `<div class="loading-placeholder">No registration RSVPs yet.</div>`;
        }
    }

    renderEventsGrid() {
        const query = this.dom.globalSearch.value.toLowerCase().trim();
        const activeCategoryChip = this.dom.categoryChips.querySelector('.chip.active');
        const filterCategory = activeCategoryChip ? activeCategoryChip.getAttribute('data-category') : 'all';
        const sortOption = this.dom.eventSort.value;

        // 1. Filter
        let filtered = this.events.filter(event => {
            const matchesSearch = event.title.toLowerCase().includes(query) || 
                                  event.speaker.toLowerCase().includes(query) || 
                                  event.location.toLowerCase().includes(query) ||
                                  event.description.toLowerCase().includes(query);
            
            const matchesCategory = filterCategory === 'all' || event.category === filterCategory;

            return matchesSearch && matchesCategory;
        });

        // 2. Sort
        filtered.sort((a, b) => {
            if (sortOption === 'date-asc') {
                return new Date(a.date) - new Date(b.date);
            } else if (sortOption === 'date-desc') {
                return new Date(b.date) - new Date(a.date);
            } else if (sortOption === 'title-asc') {
                return a.title.localeCompare(b.title);
            } else if (sortOption === 'rsvps-desc') {
                const rsvpsA = a.rsvps ? a.rsvps.length : 0;
                const rsvpsB = b.rsvps ? b.rsvps.length : 0;
                return rsvpsB - rsvpsA;
            }
            return 0;
        });

        const grid = this.dom.eventsGridContainer;
        if (filtered.length > 0) {
            grid.innerHTML = filtered.map(event => {
                let coverSrc = event.cover;
                if (event.coverFileBlob) {
                    coverSrc = URL.createObjectURL(event.coverFileBlob);
                }
                const rsvpsCount = event.rsvps ? event.rsvps.length : 0;
                const isUserRegistered = event.rsvps && event.rsvps.includes(this.currentUser);

                return `
                    <div class="event-card glass-panel animate-on-load">
                        <div class="event-card-img" style="background-image: url('${coverSrc}');">
                            <span class="badge badge-info card-cat-badge">${event.category}</span>
                        </div>
                        <div class="event-card-content">
                            <span class="event-card-date">${this.formatDate(event.date)} at ${this.formatTime(event.time)}</span>
                            <h3 class="event-card-title">${event.title}</h3>
                            <p class="event-card-desc">${event.description}</p>
                            <div class="event-card-meta">
                                <span><i class='bx bx-map'></i> ${event.location}</span>
                                <span><i class='bx bx-user-voice'></i> Hosted by ${event.speaker}</span>
                                <span><i class='bx bxs-group'></i> ${rsvpsCount} attending</span>
                            </div>
                        </div>
                        <div class="event-card-actions">
                            <button class="btn ${isUserRegistered ? 'btn-secondary' : 'btn-primary'} btn-sm btn-glow btn-block" data-action="rsvp" data-id="${event.id}">
                                ${isUserRegistered ? 'Leave Event' : 'RSVP Now'}
                            </button>
                            <button class="btn btn-secondary btn-sm" data-action="details" data-id="${event.id}">
                                Details
                            </button>
                        </div>
                    </div>
                `;
            }).join('');

            // Hook Event Listeners for actions
            grid.querySelectorAll('[data-action="rsvp"]').forEach(btn => {
                btn.addEventListener('click', (e) => {
                    const id = btn.getAttribute('data-id');
                    this.toggleRSVP(id);
                });
            });

            grid.querySelectorAll('[data-action="details"]').forEach(btn => {
                btn.addEventListener('click', (e) => {
                    const id = btn.getAttribute('data-id');
                    this.openEventDetails(id);
                });
            });
        } else {
            grid.innerHTML = `<div class="loading-placeholder" style="grid-column: 1/-1;">No events match your criteria. Try adjusting filters or searches.</div>`;
        }
    }

    renderMediaGallery() {
        const eventIdFilter = this.dom.mediaEventFilter.value;
        const activeTypeChip = this.dom.galleryFilterChips.querySelector('.chip-sm.active');
        const filterType = activeTypeChip ? activeTypeChip.getAttribute('data-type') : 'all';
        const query = this.dom.globalSearch.value.toLowerCase().trim();

        // Filter media
        let filtered = this.media.filter(item => {
            const matchesEvent = eventIdFilter === 'all' || item.eventId === eventIdFilter;
            
            let isTypeMatch = true;
            if (filterType === 'image') isTypeMatch = item.type.startsWith('image/');
            if (filterType === 'video') isTypeMatch = item.type.startsWith('video/');

            const matchesSearch = item.name.toLowerCase().includes(query) || 
                                  (item.eventName && item.eventName.toLowerCase().includes(query));

            return matchesEvent && isTypeMatch && matchesSearch;
        });

        // Sort descending (latest uploaded first)
        filtered.sort((a, b) => new Date(b.uploadDate) - new Date(a.uploadDate));
        
        // Cache this for Lightbox navigation
        this.filteredMediaList = filtered;

        // Update count text
        this.dom.galleryCountLabel.innerText = `${filtered.length} items found`;

        const container = this.dom.mediaGridContainer;
        if (filtered.length > 0) {
            container.innerHTML = filtered.map((item, index) => {
                const objectUrl = URL.createObjectURL(item.fileBlob);
                const isVideo = item.type.startsWith('video/');
                
                let thumbMarkup = '';
                if (isVideo) {
                    thumbMarkup = `
                        <video class="media-card-thumb" src="${objectUrl}#t=0.5" muted></video>
                        <div class="video-overlay-icon"><i class='bx bx-play'></i></div>
                        <span class="media-type-badge"><i class='bx bx-video'></i></span>
                    `;
                } else {
                    thumbMarkup = `
                        <img class="media-card-thumb" src="${objectUrl}" alt="${item.name}">
                        <span class="media-type-badge"><i class='bx bx-image-alt'></i></span>
                    `;
                }

                return `
                    <div class="media-card glass-panel" data-index="${index}">
                        ${thumbMarkup}
                        <div class="media-card-overlay">
                            <span class="media-card-title" title="${item.name}">${item.name}</span>
                            <span class="media-card-event">${item.eventName}</span>
                        </div>
                    </div>
                `;
            }).join('');

            // Hook details opening click
            container.querySelectorAll('.media-card').forEach(card => {
                card.addEventListener('click', () => {
                    const idx = parseInt(card.getAttribute('data-index'), 10);
                    this.openLightbox(idx);
                });
            });
        } else {
            container.innerHTML = `<div class="loading-placeholder" style="grid-column: 1/-1;">No media files uploaded yet for this filter. Drop files in the upload zone!</div>`;
        }
    }

    populateMediaFilters() {
        const selector = this.dom.mediaEventFilter;
        // Keep "All Events" option
        selector.innerHTML = `<option value="all">All Events</option>`;
        
        this.events.forEach(event => {
            const opt = document.createElement('option');
            opt.value = event.id;
            opt.textContent = event.title;
            selector.appendChild(opt);
        });

        // Also update selectors in the event Creation screen if needed
    }

    // 6. EVENT MODAL DETAILS & ACTION LOGIC
    openEventDetails(id) {
        const event = this.events.find(e => e.id === id);
        if (!event) return;

        let coverSrc = event.cover;
        if (event.coverFileBlob) {
            coverSrc = URL.createObjectURL(event.coverFileBlob);
        }

        this.dom.modalCoverImg.style.backgroundImage = `url('${coverSrc}')`;
        this.dom.modalEventCategory.className = `badge badge-${event.category === 'Conference' ? 'info' : event.category === 'Festival' ? 'success' : 'primary'}`;
        this.dom.modalEventCategory.innerText = event.category;
        
        this.dom.modalEventTitle.innerText = event.title;
        this.dom.modalEventDate.innerText = this.formatDate(event.date);
        this.dom.modalEventTime.innerText = this.formatTime(event.time);
        this.dom.modalEventLocation.innerText = event.location;
        this.dom.modalEventDesc.innerText = event.description;
        this.dom.modalEventSpeaker.innerText = event.speaker;

        // RSVP Count and state
        const rsvpCount = event.rsvps ? event.rsvps.length : 0;
        this.dom.modalRsvpCount.innerText = rsvpCount;
        
        const isUserRegistered = event.rsvps && event.rsvps.includes(this.currentUser);
        if (isUserRegistered) {
            this.dom.modalRegisterBtn.innerText = 'Cancel RSVP Registration';
            this.dom.modalRegisterBtn.className = 'btn btn-secondary btn-block';
        } else {
            this.dom.modalRegisterBtn.innerText = 'RSVP For Event';
            this.dom.modalRegisterBtn.className = 'btn btn-primary btn-block btn-glow';
        }

        // RSVP Avatars Stack
        const avatarsContainer = this.dom.modalRsvpAvatars;
        if (event.rsvps && event.rsvps.length > 0) {
            avatarsContainer.innerHTML = event.rsvps.slice(0, 4).map(user => {
                const seed = encodeURIComponent(user);
                return `<img src="https://api.dicebear.com/7.x/initials/svg?seed=${seed}" alt="User avatar" class="rsvp-avatar" title="${user}">`;
            }).join('');
        } else {
            avatarsContainer.innerHTML = '';
        }

        // Agenda items rendering
        const agendaContainer = this.dom.modalAgendaList;
        if (event.agenda && event.agenda.length > 0) {
            agendaContainer.innerHTML = event.agenda.map(item => `
                <li class="modal-agenda-item">
                    <span class="agenda-time-box">${item.time}</span>
                    <span class="agenda-text-box">${item.title}</span>
                </li>
            `).join('');
        } else {
            agendaContainer.innerHTML = `<li class="modal-agenda-item">No official agenda items scheduled yet. Check back soon.</li>`;
        }

        // Modal Action Button Listeners
        // Avoid duplicate event listener creation
        const rsvpClone = this.dom.modalRegisterBtn.cloneNode(true);
        this.dom.modalRegisterBtn.parentNode.replaceChild(rsvpClone, this.dom.modalRegisterBtn);
        this.dom.modalRegisterBtn = rsvpClone;
        this.dom.modalRegisterBtn.addEventListener('click', () => {
            this.toggleRSVP(event.id);
            // Re-render open modal details
            this.openEventDetails(event.id);
        });

        // Edit Button click
        const editClone = this.dom.modalEditEventBtn.cloneNode(true);
        this.dom.modalEditEventBtn.parentNode.replaceChild(editClone, this.dom.modalEditEventBtn);
        this.dom.modalEditEventBtn = editClone;
        this.dom.modalEditEventBtn.addEventListener('click', () => {
            this.dom.eventDetailsModal.classList.remove('active');
            this.loadEventIntoForm(event);
        });

        // Delete Button click
        const deleteClone = this.dom.modalDeleteEventBtn.cloneNode(true);
        this.dom.modalDeleteEventBtn.parentNode.replaceChild(deleteClone, this.dom.modalDeleteEventBtn);
        this.dom.modalDeleteEventBtn = deleteClone;
        this.dom.modalDeleteEventBtn.addEventListener('click', () => {
            if (confirm(`Are you sure you want to permanently delete the event "${event.title}"?`)) {
                this.deleteEvent(event.id);
            }
        });

        // Show Modal
        this.dom.eventDetailsModal.classList.add('active');
    }

    async toggleRSVP(id) {
        const event = this.events.find(e => e.id === id);
        if (!event) return;

        if (!event.rsvps) event.rsvps = [];

        const index = event.rsvps.indexOf(this.currentUser);
        if (index > -1) {
            // Cancel registration
            event.rsvps.splice(index, 1);
        } else {
            // Add user registration
            event.rsvps.push(this.currentUser);
        }

        // Save
        await this.db.saveEvent(event);
        await this.loadData();
        
        // Re-render UI
        this.renderDashboard();
        this.renderEventsGrid();
    }

    async deleteEvent(id) {
        await this.db.deleteEvent(id);
        
        // Also delete any media elements linked to this event? (Optional: clean up database)
        // Or keep them as historical. Let's delete media files matching this event to free up IndexedDB space.
        const matchingMedia = this.media.filter(m => m.eventId === id);
        for (const item of matchingMedia) {
            await this.db.deleteMedia(item.id);
        }

        await this.loadData();
        
        // Close modal and refresh UI
        this.dom.eventDetailsModal.classList.remove('active');
        this.populateMediaFilters();
        this.renderDashboard();
        this.renderEventsGrid();
    }

    // 7. FORM MANAGEMENT (CREATE / EDIT EVENT)
    resetEventForm() {
        this.dom.eventForm.reset();
        this.dom.eventId.value = '';
        this.dom.agendaItemsContainer.innerHTML = '';
        this.dom.coverFileName.innerText = '';
        this.customCoverFile = null;

        // Reset to preset selection tab
        this.dom.tabBtnPresets.click();
        
        // Title reset
        this.dom.formTitle.innerText = 'Create New Event';
        this.dom.formDesc.innerText = 'Define details, set location, schedule sessions, and publish the event.';
        this.dom.submitEventBtn.innerText = 'Publish Event';

        // Add 1 default empty agenda row
        this.addAgendaRow();
    }

    addAgendaRow(timeValue = '', titleValue = '') {
        const container = this.dom.agendaItemsContainer;
        const row = document.createElement('div');
        row.className = 'agenda-item-row';
        
        row.innerHTML = `
            <input type="text" placeholder="e.g. 09:00 AM" class="agenda-time" required value="${timeValue}">
            <input type="text" placeholder="Session / Agenda Title" class="agenda-title" required value="${titleValue}">
            <button type="button" class="agenda-remove-btn"><i class='bx bx-trash'></i></button>
        `;

        row.querySelector('.agenda-remove-btn').addEventListener('click', () => {
            // Only allow removal if more than 1 row exists
            if (container.children.length > 1) {
                row.remove();
            } else {
                alert('An event must have at least one agenda session schedule.');
            }
        });

        container.appendChild(row);
    }

    handleCustomCoverSelect(file) {
        if (!file.type.startsWith('image/')) {
            alert('Please select a valid cover image file (PNG/JPG).');
            return;
        }
        this.customCoverFile = file;
        this.dom.coverFileName.innerText = `Selected File: ${file.name} (${this.formatBytes(file.size)})`;
    }

    loadEventIntoForm(event) {
        this.resetEventForm();
        
        this.dom.eventId.value = event.id;
        this.dom.eventTitle.value = event.title;
        this.dom.eventCategory.value = event.category;
        this.dom.eventSpeaker.value = event.speaker;
        this.dom.eventDate.value = event.date;
        this.dom.eventTime.value = event.time;
        this.dom.eventLocation.value = event.location;
        this.dom.eventDescription.value = event.description;

        // Custom Cover vs preset
        if (event.coverFileBlob) {
            // It has custom cover upload
            this.dom.tabBtnCustom.click();
            this.customCoverFile = event.coverFileBlob;
            this.dom.coverFileName.innerText = `Currently stored custom cover (Upload replacement if needed)`;
        } else {
            // Find preset radio matching cover path
            const radios = document.getElementsByName('cover-preset');
            radios.forEach(radio => {
                if (radio.value === event.cover) {
                    radio.checked = true;
                }
            });
            this.dom.tabBtnPresets.click();
        }

        // Agenda Items
        const agendaContainer = this.dom.agendaItemsContainer;
        agendaContainer.innerHTML = '';
        if (event.agenda && event.agenda.length > 0) {
            event.agenda.forEach(item => {
                this.addAgendaRow(item.time, item.title);
            });
        } else {
            this.addAgendaRow();
        }

        // Update Form Headings
        this.dom.formTitle.innerText = 'Edit Event';
        this.dom.formDesc.innerText = `Modifying "${event.title}". All changes will be saved.`;
        this.dom.submitEventBtn.innerText = 'Save Changes';

        // Direct Route to Form
        window.location.hash = 'create';
    }

    async handleEventFormSubmit(e) {
        e.preventDefault();

        // 1. Gather basic fields
        const id = this.dom.eventId.value || Date.now().toString();
        const title = this.dom.eventTitle.value;
        const category = this.dom.eventCategory.value;
        const speaker = this.dom.eventSpeaker.value;
        const date = this.dom.eventDate.value;
        const time = this.dom.eventTime.value;
        const location = this.dom.eventLocation.value;
        const description = this.dom.eventDescription.value;

        // 2. Build Agenda list
        const agendaItems = [];
        const rows = this.dom.agendaItemsContainer.querySelectorAll('.agenda-item-row');
        rows.forEach(row => {
            const timeVal = row.querySelector('.agenda-time').value.trim();
            const titleVal = row.querySelector('.agenda-title').value.trim();
            if (timeVal && titleVal) {
                agendaItems.push({ time: timeVal, title: titleVal });
            }
        });

        // 3. Assemble Cover Image Info
        let cover = '';
        let coverFileBlob = null;

        const isPresetTabActive = this.dom.tabBtnPresets.classList.contains('active');
        if (isPresetTabActive) {
            // Get selected preset radio button
            const selectedPreset = document.querySelector('input[name="cover-preset"]:checked');
            cover = selectedPreset ? selectedPreset.value : 'assets/technexus.png';
        } else {
            // Custom Upload
            if (this.customCoverFile) {
                coverFileBlob = this.customCoverFile;
            } else {
                // If editing and no new file was uploaded, keep existing cover
                const existingEvent = this.events.find(evt => evt.id === id);
                if (existingEvent && existingEvent.coverFileBlob) {
                    coverFileBlob = existingEvent.coverFileBlob;
                } else {
                    cover = 'assets/technexus.png'; // Fallback
                }
            }
        }

        // Get RSVPs (if editing, keep them, otherwise start empty)
        let rsvps = [];
        const existingEvent = this.events.find(evt => evt.id === id);
        if (existingEvent && existingEvent.rsvps) {
            rsvps = existingEvent.rsvps;
        }

        // 4. Create Event Object
        const newEventObj = {
            id,
            title,
            category,
            date,
            time,
            location,
            speaker,
            description,
            agenda: agendaItems,
            rsvps,
            cover,
            coverFileBlob
        };

        try {
            await this.db.saveEvent(newEventObj);
            await this.loadData();
            
            // UI updates
            this.resetEventForm();
            this.populateMediaFilters();
            
            // Redirect back to events page
            window.location.hash = 'events';
        } catch (error) {
            console.error('Error saving event:', error);
            alert('Failed to save the event. Please try again.');
        }
    }

    // 8. MEDIA VAULT OPERATIONS
    async handleMediaUpload(files) {
        const filterVal = this.dom.mediaEventFilter.value;
        
        let selectedEventId = '';
        let selectedEventName = 'Global Media';

        if (filterVal !== 'all') {
            selectedEventId = filterVal;
            const event = this.events.find(e => e.id === filterVal);
            if (event) selectedEventName = event.title;
        } else {
            // Prompt to select event or link to first available
            if (this.events.length > 0) {
                selectedEventId = this.events[0].id;
                selectedEventName = this.events[0].title;
            } else {
                alert('Please create at least one event first before uploading media.');
                return;
            }
        }

        let uploadedCount = 0;
        for (let i = 0; i < files.length; i++) {
            const file = files[i];

            // Verify file types (images or videos only)
            const isImage = file.type.startsWith('image/');
            const isVideo = file.type.startsWith('video/');

            if (!isImage && !isVideo) {
                alert(`File ${file.name} is not a valid photo or video file format.`);
                continue;
            }

            const mediaItem = {
                name: file.name,
                type: file.type,
                size: file.size,
                uploadDate: new Date().toISOString(),
                eventId: selectedEventId,
                eventName: selectedEventName,
                fileBlob: file
            };

            await this.db.saveMedia(mediaItem);
            uploadedCount++;
        }

        if (uploadedCount > 0) {
            await this.loadData();
            this.renderDashboard();
            this.renderMediaGallery();
        }
    }

    // 9. LIGHTBOX MEDIA VIEWER
    openLightbox(index) {
        if (index < 0 || index >= this.filteredMediaList.length) return;
        
        this.currentLightboxIndex = index;
        const item = this.filteredMediaList[index];
        const isVideo = item.type.startsWith('video/');
        const objectUrl = URL.createObjectURL(item.fileBlob);

        const mediaHolder = this.dom.lightboxMediaHolder;
        mediaHolder.innerHTML = ''; // Clear

        if (isVideo) {
            const video = document.createElement('video');
            video.src = objectUrl;
            video.controls = true;
            video.autoplay = true;
            video.playsInline = true;
            mediaHolder.appendChild(video);
        } else {
            const img = document.createElement('img');
            img.src = objectUrl;
            img.alt = item.name;
            mediaHolder.appendChild(img);
        }

        // Details Side Pane
        this.dom.lightboxMediaTitle.innerText = item.name;
        this.dom.lightboxEventName.innerText = item.eventName;
        this.dom.lightboxFileType.innerText = item.type.split('/')[1].toUpperCase();
        this.dom.lightboxUploadDate.innerText = this.formatDate(item.uploadDate.split('T')[0]);

        // Download Action
        this.dom.lightboxDownloadBtn.href = objectUrl;
        this.dom.lightboxDownloadBtn.download = item.name;

        // Delete action
        const delBtnClone = this.dom.lightboxDeleteBtn.cloneNode(true);
        this.dom.lightboxDeleteBtn.parentNode.replaceChild(delBtnClone, this.dom.lightboxDeleteBtn);
        this.dom.lightboxDeleteBtn = delBtnClone;
        this.dom.lightboxDeleteBtn.addEventListener('click', () => {
            if (confirm(`Remove this media element from the vault?`)) {
                this.deleteMediaItem(item.id);
            }
        });

        // Toggle Navigation Buttons visibility depending on index & length
        this.dom.lightboxPrevBtn.style.visibility = index === 0 ? 'hidden' : 'visible';
        this.dom.lightboxNextBtn.style.visibility = index === this.filteredMediaList.length - 1 ? 'hidden' : 'visible';

        this.dom.mediaLightboxModal.classList.add('active');
    }

    closeLightbox() {
        const mediaHolder = this.dom.lightboxMediaHolder;
        // Pause and reset video if it was playing to stop sound
        const video = mediaHolder.querySelector('video');
        if (video) {
            video.pause();
            video.src = '';
        }
        this.dom.mediaLightboxModal.classList.remove('active');
        this.currentLightboxIndex = -1;
    }

    navigateLightbox(direction) {
        const nextIndex = this.currentLightboxIndex + direction;
        if (nextIndex >= 0 && nextIndex < this.filteredMediaList.length) {
            // Close media elements currently running
            const video = this.dom.lightboxMediaHolder.querySelector('video');
            if (video) video.pause();

            this.openLightbox(nextIndex);
        }
    }

    async deleteMediaItem(id) {
        await this.db.deleteMedia(id);
        await this.loadData();
        
        this.closeLightbox();
        this.renderDashboard();
        this.renderMediaGallery();
    }

    // 10. FORMATTING UTILITIES
    formatDate(dateStr) {
        if (!dateStr) return '';
        const date = new Date(dateStr);
        return date.toLocaleDateString('en-US', {
            month: 'short',
            day: 'numeric',
            year: 'numeric'
        });
    }

    formatTime(timeStr) {
        if (!timeStr) return '';
        // If format is HH:MM (24-hour)
        const parts = timeStr.split(':');
        if (parts.length < 2) return timeStr;
        let hours = parseInt(parts[0], 10);
        const minutes = parts[1];
        const ampm = hours >= 12 ? 'PM' : 'AM';
        hours = hours % 12;
        hours = hours ? hours : 12; // the hour '0' should be '12'
        return `${hours}:${minutes} ${ampm}`;
    }

    formatBytes(bytes, decimals = 2) {
        if (bytes === 0) return '0 Bytes';
        const k = 1024;
        const dm = decimals < 0 ? 0 : decimals;
        const sizes = ['Bytes', 'KB', 'MB', 'GB'];
        const i = Math.floor(Math.log(bytes) / Math.log(k));
        return parseFloat((bytes / Math.pow(k, i)).toFixed(dm)) + ' ' + sizes[i];
    }
}

// 11. BOOTSTRAP APP ON DOM LOAD
document.addEventListener('DOMContentLoaded', () => {
    const app = new App();
    app.init();
});
