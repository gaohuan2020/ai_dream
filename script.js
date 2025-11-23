document.addEventListener('DOMContentLoaded', () => {
    // Initialize Map
    // Default to a central location (e.g., World or specific city)
    const map = L.map('map').setView([40.7128, -74.0060], 13); // Default New York

    // Add OpenStreetMap Tile Layer (No API key required)
    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
        maxZoom: 19,
        attribution: '© OpenStreetMap contributors'
    }).addTo(map);

    // Elements
    const searchInput = document.getElementById('location-search');
    const searchBtn = document.getElementById('search-btn');
    const uploadTrigger = document.getElementById('upload-trigger');
    const photoUpload = document.getElementById('photo-upload');
    const photoPreviewContainer = document.getElementById('photo-preview-container');
    const photoPreview = document.getElementById('photo-preview');
    const removePhotoBtn = document.getElementById('remove-photo');
    const poseBtn = document.getElementById('pose-btn');
    const poseOptions = document.getElementById('pose-options');
    const currentPoseSpan = document.getElementById('current-pose');
    const poseOptionItems = document.querySelectorAll('.pose-option');

    let currentMarker = null;
    let selectedLocation = null;

    function setLocation(lat, lon) {
        selectedLocation = { lat, lon };
        console.log('Selected Location:', selectedLocation);

        if (currentMarker) {
            map.removeLayer(currentMarker);
        }
        currentMarker = L.marker([lat, lon]).addTo(map);
        // map.flyTo([lat, lon], map.getZoom()); // Optional: Don't force zoom change on click, or do?
        // Let's just pan if needed or keep as is. 
        // If called from search, we might want to fly.
    }

    // Map Click Handler
    map.on('click', (e) => {
        const { lat, lng } = e.latlng;
        setLocation(lat, lng);
    });

    // Search Functionality
    async function searchLocation() {
        const query = searchInput.value.trim();
        console.log(`[Search] Initiating search for query: "${query}"`);
        if (!query) return;

        try {
            // Use Nominatim API for geocoding
            console.log(`[Search] Calling Nominatim API...`);
            const response = await fetch(`https://nominatim.openstreetmap.org/search?format=json&q=${encodeURIComponent(query)}`);
            const data = await response.json();
            console.log(`[Search] API Response:`, data);

            if (data && data.length > 0) {
                const { lat, lon } = data[0];
                const latNum = parseFloat(lat);
                const lonNum = parseFloat(lon);
                console.log(`[Search] Location found: ${latNum}, ${lonNum}`);
                map.flyTo([latNum, lonNum], 13);
                setLocation(latNum, lonNum);
            } else {
                console.warn(`[Search] Location not found for query: "${query}"`);
                alert('Location not found');
            }
        } catch (error) {
            console.error('Error searching location:', error);
            alert('Error searching location');
        }
    }

    searchBtn.addEventListener('click', searchLocation);
    searchInput.addEventListener('keypress', (e) => {
        if (e.key === 'Enter') searchLocation();
    });

    // Photo Upload Handling
    // If the user clicks the upload trigger (which we might show initially or always)
    // Here we are simulating the flow where maybe there isn't a button in the screenshot 
    // but let's assume clicking the preview area or a hidden button triggers it.
    
    // For now, let's make a "Upload Photo" button visible if no photo is there
    if (uploadTrigger) {
        uploadTrigger.classList.remove('hidden');
        uploadTrigger.addEventListener('click', () => photoUpload.click());
    }

    photoUpload.addEventListener('change', (e) => {
        const file = e.target.files[0];
        console.log('[Photo Upload] File selected:', file);
        if (file) {
            const reader = new FileReader();
            reader.onload = (e) => {
                console.log('[Photo Upload] File read complete');
                photoPreview.src = e.target.result;
                photoPreviewContainer.classList.remove('hidden');
                if(uploadTrigger) uploadTrigger.classList.add('hidden');
                
                // In the screenshot, the preview is small and above the pose button
            };
            reader.readAsDataURL(file);
        }
    });

    removePhotoBtn.addEventListener('click', () => {
        photoPreview.src = '';
        photoUpload.value = ''; // clear input
        photoPreviewContainer.classList.add('hidden');
        if(uploadTrigger) uploadTrigger.classList.remove('hidden');
    });

    // Pose Selector Logic
    poseBtn.addEventListener('click', () => {
        poseOptions.classList.toggle('hidden');
        if (typeof styleOptions !== 'undefined') styleOptions.classList.add('hidden');
    });

    const poseGrid = document.querySelector('.pose-grid');
    const poseTabs = document.querySelectorAll('.pose-tab');

    // Style Selector Logic
    const styleBtn = document.getElementById('style-btn');
    const styleOptions = document.getElementById('style-options');
    const currentStyleSpan = document.getElementById('current-style');
    const styleOptionItems = document.querySelectorAll('.style-option');

    if (styleBtn) {
        styleBtn.addEventListener('click', () => {
            styleOptions.classList.toggle('hidden');
            poseOptions.classList.add('hidden');
        });
    }

    if (styleOptionItems) {
        styleOptionItems.forEach(item => {
            item.addEventListener('click', () => {
                styleOptionItems.forEach(i => i.classList.remove('selected'));
                item.classList.add('selected');
                const value = item.getAttribute('data-value');
                currentStyleSpan.textContent = value;
                styleOptions.classList.add('hidden');
            });
        });
    }


    // Define Pose Data
    const poses = {
        woman: [
            { name: 'Woman Standing', svg: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="5" r="2"/><path d="M12 7L9 16H15L12 7Z" /><line x1="12" y1="7" x2="9" y2="11"/><line x1="12" y1="7" x2="15" y2="11"/><line x1="10" y1="16" x2="10" y2="21"/><line x1="14" y1="16" x2="14" y2="21"/></svg>` },
            { name: 'Woman Model', svg: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="5" r="2"/><path d="M12 7L9.5 16H14.5L12 7Z" /><path d="M12 7L9 10L8 9"/><path d="M12 7L15 10L16 9"/><line x1="11" y1="16" x2="10" y2="21"/><line x1="13" y1="16" x2="15" y2="21"/></svg>` },
            { name: 'Woman Walking', svg: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="5" r="2"/><path d="M12 7L9 16H15L12 7Z" /><line x1="12" y1="7" x2="15" y2="11"/><line x1="12" y1="7" x2="9" y2="11"/><line x1="11" y1="16" x2="10" y2="21"/><line x1="13" y1="16" x2="16" y2="21"/></svg>` },
            { name: 'Woman Posing', svg: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="5" r="2"/><path d="M12 7L9 16H15L12 7Z" /><path d="M12 7L8 6"/><path d="M12 7L16 6"/><line x1="11" y1="16" x2="11" y2="21"/><line x1="13" y1="16" x2="13" y2="21"/></svg>` },
            { name: 'Woman Casual', svg: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="5" r="2"/><path d="M12 7L9.5 16H14.5L12 7Z" /><line x1="12" y1="7" x2="9" y2="10"/><line x1="12" y1="7" x2="15" y2="10"/><line x1="11" y1="16" x2="11" y2="21"/><line x1="13" y1="16" x2="14" y2="21"/></svg>` }
        ],
        man: [
            { name: 'Standing', svg: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="5" r="2"/><line x1="12" y1="7" x2="12" y2="14"/><line x1="12" y1="14" x2="9" y2="21"/><line x1="12" y1="14" x2="15" y2="21"/><line x1="12" y1="9" x2="9" y2="12"/><line x1="12" y1="9" x2="15" y2="12"/></svg>` },
            { name: 'Walking', svg: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="5" r="2"/><line x1="12" y1="7" x2="12" y2="14"/><line x1="12" y1="14" x2="8" y2="20"/><line x1="12" y1="14" x2="16" y2="20"/><line x1="12" y1="9" x2="8" y2="11"/><line x1="12" y1="9" x2="16" y2="11"/></svg>` },
            { name: 'Leaning', svg: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="5" r="2"/><line x1="11" y1="7" x2="13" y2="14"/><line x1="13" y1="14" x2="13" y2="21"/><path d="M13 14L10 21"/><line x1="12" y1="9" x2="9" y2="12"/><line x1="12" y1="9" x2="15" y2="12"/><line x1="7" y1="5" x2="7" y2="21" stroke-dasharray="2 2"/></svg>` },
            { name: 'Wide Arms', svg: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="5" r="2"/><line x1="12" y1="7" x2="12" y2="14"/><line x1="12" y1="14" x2="10" y2="21"/><line x1="12" y1="14" x2="14" y2="21"/><line x1="12" y1="9" x2="6" y2="7"/><line x1="12" y1="9" x2="18" y2="7"/></svg>` },
            { name: 'Straight', svg: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="5" r="2"/><line x1="12" y1="7" x2="12" y2="14"/><line x1="12" y1="14" x2="11" y2="21"/><line x1="12" y1="14" x2="13" y2="21"/><line x1="12" y1="9" x2="10" y2="13"/><line x1="12" y1="9" x2="14" y2="13"/></svg>` }
        ],
        child: [
            { name: 'Child Running', svg: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="10" r="2"/><line x1="12" y1="12" x2="12" y2="16"/><line x1="12" y1="16" x2="10" y2="20"/><line x1="12" y1="16" x2="15" y2="19"/><line x1="12" y1="13" x2="9" y2="14"/><line x1="12" y1="13" x2="15" y2="12"/></svg>` },
            { name: 'Child Playing', svg: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="10" r="2"/><line x1="12" y1="12" x2="12" y2="16"/><line x1="12" y1="16" x2="9" y2="20"/><line x1="12" y1="16" x2="15" y2="20"/><line x1="12" y1="13" x2="8" y2="11"/><line x1="12" y1="13" x2="16" y2="11"/></svg>` },
            { name: 'Child Jumping', svg: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="8" r="2"/><line x1="12" y1="10" x2="12" y2="14"/><line x1="12" y1="14" x2="10" y2="16"/><line x1="12" y1="14" x2="14" y2="16"/><line x1="12" y1="11" x2="10" y2="9"/><line x1="12" y1="11" x2="14" y2="9"/></svg>` },
            { name: 'Child Standing', svg: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="10" r="2"/><line x1="12" y1="12" x2="12" y2="16"/><line x1="12" y1="16" x2="11" y2="20"/><line x1="12" y1="16" x2="13" y2="20"/><line x1="12" y1="13" x2="10" y2="15"/><line x1="12" y1="13" x2="14" y2="15"/></svg>` },
            { name: 'Child Sitting', svg: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="2"/><line x1="12" y1="14" x2="12" y2="18"/><line x1="12" y1="18" x2="10" y2="20"/><line x1="12" y1="18" x2="14" y2="20"/><line x1="12" y1="15" x2="10" y2="16"/><line x1="12" y1="15" x2="14" y2="16"/></svg>` }
        ]
    };

    function renderPoses(category) {
        console.log(`[Pose] Rendering poses for category: ${category}`);
        const categoryPoses = poses[category] || [];
        poseGrid.innerHTML = categoryPoses.map(pose => `
            <div class="pose-option" data-value="${pose.name}">
                ${pose.svg}
            </div>
        `).join('');

        // Re-attach listeners to new elements
        attachPoseListeners();
    }

    function attachPoseListeners() {
        const options = poseGrid.querySelectorAll('.pose-option');
        options.forEach(item => {
            item.addEventListener('click', () => {
                options.forEach(i => i.classList.remove('selected'));
                item.classList.add('selected');
                const value = item.getAttribute('data-value');
                console.log(`[Pose] Selected pose: ${value}`);
                currentPoseSpan.textContent = value;
            });
        });
    }

    // Tab Logic
    poseTabs.forEach(tab => {
        tab.addEventListener('click', () => {
            poseTabs.forEach(t => t.classList.remove('active'));
            tab.classList.add('active');
            const category = tab.getAttribute('data-category');
            renderPoses(category);
        });
    });

    // Initial Render (Man default)
    renderPoses('man');

    // --- Snap / Image Generation Logic ---
    const snapBtn = document.getElementById('snap-btn');
    const resultContainer = document.getElementById('result-container');
    const loadingSpinner = document.getElementById('loading-spinner');
    const generatedImage = document.getElementById('generated-image');
    
    // Gallery Elements
    const galleryToggleBtn = document.getElementById('gallery-toggle-btn');
    const galleryContainer = document.getElementById('gallery-container');
    const closeGalleryBtn = document.getElementById('close-gallery');
    const galleryGrid = document.getElementById('gallery-grid');
    
    // Pagination Elements
    const prevPageBtn = document.getElementById('prev-page-btn');
    const nextPageBtn = document.getElementById('next-page-btn');
    const pageInfo = document.getElementById('page-info');

    // Lightbox Elements
    const lightbox = document.getElementById('image-lightbox');
    const lightboxImg = document.getElementById('lightbox-img');
    const captionText = document.getElementById('caption');
    const closeLightbox = document.querySelector('.close-lightbox');

    // Delete Modal Elements
    const deleteModal = document.getElementById('delete-modal');
    const confirmDeleteBtn = document.getElementById('confirm-delete');
    const cancelDeleteBtn = document.getElementById('cancel-delete');
    let pendingDeleteId = null;

    // --- IndexedDB Logic (Fix for QuotaExceededError) ---
    const DB_NAME = 'WanderLensDB';
    const STORE_NAME = 'gallery';
    const DB_VERSION = 1;

    function openDB() {
        return new Promise((resolve, reject) => {
            const request = indexedDB.open(DB_NAME, DB_VERSION);
            request.onupgradeneeded = (event) => {
                const db = event.target.result;
                if (!db.objectStoreNames.contains(STORE_NAME)) {
                    const store = db.createObjectStore(STORE_NAME, { keyPath: 'id' });
                    store.createIndex('date', 'date', { unique: false });
                }
            };
            request.onsuccess = (event) => resolve(event.target.result);
            request.onerror = (event) => reject(event.target.error);
        });
    }

    async function saveToDB(imageData) {
        const db = await openDB();
        return new Promise((resolve, reject) => {
            const transaction = db.transaction([STORE_NAME], 'readwrite');
            const store = transaction.objectStore(STORE_NAME);
            const request = store.add(imageData);
            request.onsuccess = () => resolve(request.result);
            request.onerror = () => reject(request.error);
        });
    }

    async function getImagesFromDB(page = 1, limit = 5) {
        const db = await openDB();
        return new Promise((resolve, reject) => {
            const transaction = db.transaction([STORE_NAME], 'readonly');
            const store = transaction.objectStore(STORE_NAME);
            const index = store.index('date'); // sort by date
            const request = index.openCursor(null, 'prev'); // newest first
            
            const images = [];
            let hasMore = false;
            let skipped = 0;
            const skipCount = (page - 1) * limit;

            request.onsuccess = (event) => {
                const cursor = event.target.result;
                if (cursor) {
                    if (skipped < skipCount) {
                        skipped++;
                        cursor.continue();
                    } else if (images.length < limit) {
                        images.push(cursor.value);
                        cursor.continue();
                    } else {
                        hasMore = true;
                        resolve({ images, hasMore });
                    }
                } else {
                    resolve({ images, hasMore });
                }
            };
            request.onerror = () => reject(request.error);
        });
    }

    async function deleteFromDB(id) {
        const db = await openDB();
        return new Promise((resolve, reject) => {
            const transaction = db.transaction([STORE_NAME], 'readwrite');
            const store = transaction.objectStore(STORE_NAME);
            const request = store.delete(id);
            request.onsuccess = () => resolve();
            request.onerror = () => reject(request.error);
        });
    }

    // Pagination State
    let currentPage = 1;
    const ITEMS_PER_PAGE = 5;

    async function renderGallery() {
        galleryGrid.innerHTML = '<p style="text-align:center; color:#999;">Loading...</p>';
        
        try {
            const { images, hasMore } = await getImagesFromDB(currentPage, ITEMS_PER_PAGE);
            
            galleryGrid.innerHTML = '';
            // Handle case where we deleted last item on a page
            if (images.length === 0 && currentPage > 1) {
                currentPage--;
                renderGallery();
                return;
            }

            if (images.length === 0 && currentPage === 1) {
                galleryGrid.innerHTML = '<p style="text-align:center; color:#999;">No photos yet.</p>';
                updatePaginationControls(false);
                return;
            }

            images.forEach(imgData => {
                const item = document.createElement('div');
                item.className = 'gallery-item';
                item.innerHTML = `
                    <img src="${imgData.url}" alt="${imgData.location}" class="gallery-thumb">
                    <button class="delete-btn" title="Delete Photo"><i class="fas fa-trash"></i></button>
                    <div class="gallery-info">
                        <div class="gallery-location"><i class="fas fa-map-marker-alt"></i> ${imgData.location}</div>
                        <div class="gallery-coords">
                            <span>${imgData.lat}, ${imgData.lon}</span>
                            <span style="margin-left:auto; font-size:0.7rem;">${new Date(imgData.date).toLocaleDateString()}</span>
                        </div>
                    </div>
                `;
                
                // Delete Logic
                const deleteBtn = item.querySelector('.delete-btn');
                deleteBtn.addEventListener('click', (e) => {
                    e.stopPropagation(); // Prevent lightbox opening
                    pendingDeleteId = imgData.id;
                    deleteModal.classList.remove('hidden');
                });

                const imgElement = item.querySelector('img');
                imgElement.style.cursor = 'zoom-in';
                imgElement.addEventListener('click', () => {
                    lightbox.classList.remove('hidden');
                    lightboxImg.src = imgData.url;
                    captionText.innerHTML = `<i class="fas fa-map-marker-alt"></i> ${imgData.location} <br> <span style="font-size:0.8em">${imgData.lat}, ${imgData.lon}</span>`;
                });

                galleryGrid.appendChild(item);
            });

            updatePaginationControls(hasMore);
        } catch (error) {
            console.error('Gallery Render Error:', error);
            galleryGrid.innerHTML = '<p style="text-align:center; color:red;">Error loading gallery.</p>';
        }
    }

    function updatePaginationControls(hasMore) {
        if(pageInfo) pageInfo.textContent = `Page ${currentPage}`;
        if(prevPageBtn) prevPageBtn.disabled = currentPage === 1;
        if(nextPageBtn) nextPageBtn.disabled = !hasMore;
    }

    // Lightbox Close Logic
    if (closeLightbox) {
        closeLightbox.addEventListener('click', () => {
            lightbox.classList.add('hidden');
        });
    }

    if (lightbox) {
        lightbox.addEventListener('click', (e) => {
            if (e.target === lightbox) {
                lightbox.classList.add('hidden');
            }
        });
    }

    // Delete Modal Logic
    if (cancelDeleteBtn) {
        cancelDeleteBtn.addEventListener('click', () => {
            deleteModal.classList.add('hidden');
            pendingDeleteId = null;
        });
    }

    if (confirmDeleteBtn) {
        confirmDeleteBtn.addEventListener('click', async () => {
            if (pendingDeleteId) {
                await deleteFromDB(pendingDeleteId);
                deleteModal.classList.add('hidden');
                pendingDeleteId = null;
                renderGallery(); // Re-render current page
            }
        });
    }

    // Close modal if clicking outside
    if (deleteModal) {
        deleteModal.addEventListener('click', (e) => {
            if (e.target === deleteModal) {
                deleteModal.classList.add('hidden');
                pendingDeleteId = null;
            }
        });
    }

    async function addToGallery(imageUrl, location, lat, lon) {
        const newImage = {
            id: Date.now(),
            url: imageUrl,
            location: location,
            lat: lat,
            lon: lon,
            date: new Date().toISOString()
        };
        
        try {
            await saveToDB(newImage);
            // If on page 1, refresh. If not, maybe alert or jump to page 1?
            // Let's just refresh if page 1 to show it immediately
            if (currentPage === 1) {
                renderGallery();
            }
        } catch (error) {
            console.error('Failed to save to gallery:', error);
            alert('Failed to save image to gallery storage.');
        }
    }

    // Pagination Listeners
    if (prevPageBtn) {
        prevPageBtn.addEventListener('click', () => {
            if (currentPage > 1) {
                currentPage--;
                renderGallery();
            }
        });
    }

    if (nextPageBtn) {
        nextPageBtn.addEventListener('click', () => {
            currentPage++;
            renderGallery();
        });
    }

    // Gallery Event Listeners
    if (galleryToggleBtn) {
        galleryToggleBtn.addEventListener('click', () => {
            galleryContainer.classList.remove('hidden');
            renderGallery();
        });
    }

    if (closeGalleryBtn) {
        closeGalleryBtn.addEventListener('click', () => {
            galleryContainer.classList.add('hidden');
        });
    }

    // Placeholder API Key - In a real app, this should be handled securely on the backend
    const OPENROUTER_API_KEY = ''; // Replace with actual key

    async function generatePhoto() {
        console.log('[Generation] Starting photo generation process...');
        // Get context
        const locationName = searchInput.value.trim() || 'Scenic View';
        const pose = currentPoseSpan.textContent || 'standing';
        const style = currentStyleSpan ? currentStyleSpan.textContent : 'Realistic';
        
        let lat, lon;

        if (selectedLocation) {
            lat = parseFloat(selectedLocation.lat).toFixed(6);
            lon = parseFloat(selectedLocation.lon).toFixed(6);
        } else {
            const center = map.getCenter();
            lat = center.lat.toFixed(6);
            lon = center.lng.toFixed(6);
        }
        
        console.log(`[Generation] Context - Location: "${locationName}", Pose: "${pose}", Style: "${style}", Coords: ${lat}, ${lon}`);

        // Construct the prompt with all details
        const prompt = `Generate a high-quality, ${style} style photo/image of a person doing a ${pose} pose at Coordinates: ${lat}, ${lon}. The person in the generated image MUST MATCH the visual appearance (clothing, face, hair) of the person in the provided user image as closely as possible. The image should reflect the current local time atmosphere and typical real-time weather of this location. 
IMPORTANT: In the bottom-left corner of the image, overlay text with elegant typography showing:
1. Coordinates: ${lat}, ${lon}
2. Location: ${locationName}
3. A weather icon representing the weather in the image
4. A short, poetic Chinese sentence introducing this location (e.g., "这里是...").`;

        console.log('[Generation] Prompt constructed:', prompt);

        // Show UI state
        resultContainer.classList.remove('hidden');
        loadingSpinner.classList.remove('hidden');
        generatedImage.classList.add('hidden');
        generatedImage.src = ''; // clear previous

        // Construct content array
        const content = [
            {
                "type": "text",
                "text": prompt
            }
        ];

        // 1. Add User Photo if available
        if (photoPreview.src && !photoPreviewContainer.classList.contains('hidden')) {
            console.log('[Generation] Adding user photo to request');
            content.push({
                "type": "image_url",
                "image_url": {
                    "url": photoPreview.src
                }
            });
        }

        // 2. Add Selected Location (Simulated via prompt for now as we don't have a street view API)
        // If we had a location image, we would push it here. 
        // For now, we rely on the text prompt to describe the location.
        // However, if you have a static map URL or similar, you can uncomment and use:
        /*
        content.push({
            "type": "image_url",
            "image_url": {
                "url": "YOUR_LOCATION_IMAGE_URL"
            }
        });
        */

        try {
            console.log('[Generation] Sending API request to OpenRouter...');
            const response = await fetch('https://openrouter.ai/api/v1/chat/completions', {
                method: 'POST',
                headers: {
                    'Authorization': `Bearer ${OPENROUTER_API_KEY}`,
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({
                    model: 'google/gemini-3-pro-image-preview',
                    messages: [
                        {
                            "role": "user",
                            "content": content
                        }
                    ],
                    modalities: ['image', 'text']
                }),
            });

            console.log('[Generation] API Response received status:', response.status);
            const result = await response.json();
            console.log('[Generation] API Response body:', result);
            
            if (result.error) {
                 console.error('API Error:', result.error);
                 alert('Error generating image: ' + result.error.message);
                 return;
            }

            if (result.choices) {
                const message = result.choices[0].message;
                if (message.images && message.images.length > 0) {
                    const imageUrl = message.images[0].image_url.url;
                    console.log('[Generation] Image URL received:', imageUrl);
                    generatedImage.src = imageUrl;
                    generatedImage.classList.remove('hidden');
                    
                    // Add to Gallery
                    addToGallery(imageUrl, locationName, lat, lon);
                } else {
                    // Fallback if no image in standardized format, though gemini-3-pro-image-preview should return it
                    console.warn('No image found in response choices', result);
                    alert('No image was generated.');
                }
            } else {
                console.warn('[Generation] No choices in response', result);
            }
        } catch (error) {
            console.error('Generation Error:', error);
            alert('Failed to connect to generation service.');
        } finally {
            loadingSpinner.classList.add('hidden');
            console.log('[Generation] Process finished');
        }
    }

    if (snapBtn) {
        snapBtn.addEventListener('click', generatePhoto);
    }

    // Close dropdown if clicking outside
    document.addEventListener('click', (e) => {
        if (!poseBtn.contains(e.target) && !poseOptions.contains(e.target)) {
            poseOptions.classList.add('hidden');
        }
        if (styleBtn && !styleBtn.contains(e.target) && !styleOptions.contains(e.target)) {
            styleOptions.classList.add('hidden');
        }
    });
});

