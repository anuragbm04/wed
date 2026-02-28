 document.addEventListener('DOMContentLoaded', () => {

    // --- 1. Element Selections ---
    const filterContainer = document.querySelector('.category-filters');
    const filterButtons = document.querySelectorAll('.filter-btn');
    const imageCards = document.querySelectorAll('.image-card');
    const galleryContainer = document.querySelector('.image-gallery');
    const modal = document.getElementById('promptModal');
    const closeModalBtn = document.getElementById('closeModalBtn');
    const loader = document.getElementById('loader-overlay');
    const loadMoreBtn = document.getElementById('load-more-btn'); 
    
    // Modal Content Elements
    const promptTextEl = document.getElementById('prompt-text');
    const copyBtn = document.getElementById('copy-prompt-btn');
    const promptView = document.getElementById('prompt-view');
    const toolsView = document.getElementById('tools-view');
    const backToPromptBtn = document.getElementById('back-to-prompt-btn');
    const aiButtons = document.querySelectorAll('.ai-button');

    // Share Popup Elements
    const shareBtn = document.getElementById('share-prompt-btn');
    const sharePopup = document.getElementById('share-popup');
    const closeShareBtn = document.getElementById('close-share-popup');
    const socialButtons = document.querySelectorAll('.social-button');

    let currentPrompt = '';
    // let currentImageSrc = ''; 

    // --- 2. Category Filtering Logic (with "Mix new slice" Fix) ---

    // --- Settings for "Load More" ---
    const INITIAL_LOAD_ALL = 8;
    const INITIAL_LOAD_OTHER = 4;
    const IMAGES_PER_PAGE_ALL = 8;
    const IMAGES_PER_PAGE_OTHER = 4;
    
    let currentFilter = 'all'; 
    let currentPages = {}; 

    const cardsByCategory = {};
    const preShuffledLists = {};
    const hasBeenShuffled = {};

    /**
     * Helper function to shuffle an array (Fisher-Yates Shuffle)
     */
    function shuffleArray(array) {
        for (let i = array.length - 1; i > 0; i--) {
            const j = Math.floor(Math.random() * (i + 1));
            [array[i], array[j]] = [array[j], array[i]];
        }
    }

    // 1. Group all cards by their category
    imageCards.forEach(card => {
        const category = card.dataset.category;
        if (!cardsByCategory[category]) {
            cardsByCategory[category] = [];
            currentPages[category] = 1; // Initialize page counter
        }
        cardsByCategory[category].push(card);
    });
    currentPages['all'] = 1; // Initialize page counter for "all"

    // 2. --- PRE-BUILD THE "ALL" CATEGORY LIST ---
    const allList = [];
    const showPerCategory = 1000; // Use a large number to get all items
    for (const category in cardsByCategory) {
        if (category === 'all') continue;
        
        const tempCategoryList = [...cardsByCategory[category]];
        shuffleArray(tempCategoryList); // Shuffle a copy
        for (let i = 0; i < showPerCategory && i < tempCategoryList.length; i++) {
            allList.push(tempCategoryList[i]);
        }
    }
    cardsByCategory['all'] = allList;
    preShuffledLists['all'] = allList; 
    // ---------------------------------------------------

    /**
     * NEW: showPage function
     * This function now shuffles the "slice" of new images before adding them.
     */
    const showPage = (filter, pageNumber) => {
        const listToShow = preShuffledLists[filter];
        if (!listToShow) return;

        const isAllCategory = (filter === 'all');
        const initialCount = isAllCategory ? INITIAL_LOAD_ALL : INITIAL_LOAD_OTHER;
        const loadMoreCount = isAllCategory ? IMAGES_PER_PAGE_ALL : IMAGES_PER_PAGE_OTHER;

        let startIndex, endIndex;

        if (pageNumber === 1) {
            // If it's the first page, show the initial amount
            startIndex = 0;
            endIndex = initialCount;
        } else {
            // If it's page 2 or more, calculate *only* the new items
            startIndex = initialCount + (pageNumber - 2) * loadMoreCount;
            endIndex = startIndex + loadMoreCount;
        }

        // --- THIS IS THE FIX ---
        // 1. Get the slice of *new* cards for this page
        let pageSlice = listToShow.slice(startIndex, endIndex);
        
        // 2. Shuffle *only this new slice* (this is the "mix")
        shuffleArray(pageSlice);

        // 3. Loop through the *shuffled new slice* and append
        //    This adds them "in below"
        pageSlice.forEach(card => {
            if (!card) return; 
            card.classList.remove('hidden');
            galleryContainer.appendChild(card); 
        });
        // --- END FIX ---

        // Update Load More Button
        // Get the total *potentially* shown cards
        const totalShown = initialCount + (pageNumber - 1) * loadMoreCount;
        if (totalShown < listToShow.length) {
            loadMoreBtn.classList.remove('hidden'); // Show button
        } else {
            loadMoreBtn.classList.add('hidden'); // Hide button
        }
    };

    /**
     * Modified filterGallery function.
     * Hides all, resets pages, and calls showPage(1)
     */
    const filterGallery = (filter) => {
        currentFilter = filter;
        currentPages[filter] = 1; // Reset page count

        // Check if this filter has been shuffled. If NOT, shuffle it.
        if (!hasBeenShuffled[filter]) {
            const listToShuffle = cardsByCategory[filter];
            if (listToShuffle) {
                shuffleArray(listToShuffle);
                preShuffledLists[filter] = listToShuffle;
            }
            hasBeenShuffled[filter] = true;
        }

        // Hide ALL cards first
        imageCards.forEach(card => card.classList.add('hidden'));

        // Call the new display function for page 1
        showPage(currentFilter, 1);
    };

     if (filterContainer) {
        filterContainer.addEventListener('click', (event) => {
            const target = event.target;
            if (!target.classList.contains('filter-btn')) return;

            filterButtons.forEach(btn => btn.classList.remove('active'));
            target.classList.add('active');

            const filterValue = target.dataset.filter;
            filterGallery(filterValue);
            
            // --- ⭐️ NEW FEATURE ADDED (Mobile-Only) ⭐️ ---
            // Check if screen width is 768px or less (mobile)
            if (window.innerWidth <= 768 && galleryContainer) {
                galleryContainer.scrollIntoView({ behavior: 'smooth', block: 'start' });
            }
            // --- END OF NEW FEATURE ---
        });
    }


    // --- NEW: Load More Button Click Event ---
    loadMoreBtn.addEventListener('click', () => {
        // Increment the page counter for the *current* filter
        currentPages[currentFilter]++;
        // Show the *next* page
        showPage(currentFilter, currentPages[currentFilter]);
    });

    // --- Run the "All" filter on page load ---
    filterGallery('all');
    // --- END of filtering logic ---


    // --- 3. Advanced Modal Logic (No Changes) ---
    // (This part is exactly the same as your code)

    // Modal Opening Logic (with 2-second loader)
    imageCards.forEach(card => {
        card.addEventListener('click', () => {
            currentPrompt = card.dataset.prompt;
            currentImageSrc = card.querySelector('img').src; 
            
            loader.style.display = 'flex';

            setTimeout(() => {
                loader.style.display = 'none';
                promptTextEl.textContent = currentPrompt;
                modal.classList.add('active');
                promptView.style.display = 'flex';
                toolsView.style.display = 'none';
                sharePopup.style.display = 'none'; 
            }, 2000); // 2-second delay
        });
    });

    // Modal Closing Logic
    const closeModal = () => {
        modal.classList.remove('active');
        sharePopup.style.display = 'none'; 
    };

    closeModalBtn.addEventListener('click', closeModal);
    modal.addEventListener('click', (e) => {
        if (e.target === modal) {
            closeModal();
        }
    });

    // Copy & 2-Step Modal Logic
    copyBtn.addEventListener('click', () => {
        navigator.clipboard.writeText(currentPrompt).then(() => {
            promptView.style.display = 'none';
            toolsView.style.display = 'flex';
        }).catch(err => {
            console.error('Failed to copy: ', err);
            alert('Failed to copy prompt.');
        });
    });

    // Back to Prompt Button Logic
    backToPromptBtn.addEventListener('click', () => {
        toolsView.style.display = 'none';
        promptView.style.display = 'flex';
    });

    // AI Tool Button Logic
    aiButtons.forEach(button => {
        button.addEventListener('click', () => {
            const baseUrl = button.dataset.aiUrl;
              window.open(baseUrl, '_blank');
        });
    });

    // Share Popup Logic
    shareBtn.addEventListener('click', () => {
        sharePopup.style.display = 'flex';
    });

    closeShareBtn.addEventListener('click', () => {
        sharePopup.style.display = 'none';
    });

    // Social Share Button Logic
    socialButtons.forEach(button => {
        button.addEventListener('click', (e) => {
            e.preventDefault(); 
            
            function isMobile() {
                return /Mobi|Android|iPhone|iPad|iPod/i.test(navigator.userAgent);
            }
            
            const social = button.dataset.social;
            const myWebsiteUrl = window.location.href; 
            
            const shareTextForApps = `Get more prompts at: ${myWebsiteUrl}\n\nCheck out this prompt:\n\n${currentPrompt}`;
            const shareTextForInstagram = `Get more prompts at: ${myWebsiteUrl}\n\nCheck out this prompt:\n\n${currentPrompt}\n\nImage: ${currentImageSrc}`;

            const encodedTextForApps = encodeURIComponent(shareTextForApps);
            const encodedUrl = encodeURIComponent(myWebsiteUrl);
            const encodedPromptOnly = encodeURIComponent(currentPrompt); 
            
            let url = '';

            if (social === 'whatsapp') {
                if (isMobile()) {
                    url = `whatsapp://send?text=${encodedTextForApps}`;
                    window.location.href = url;
                } else {
                    url = `https://api.whatsapp.com/send?text=${encodedTextForApps}`;
                    window.open(url, '_blank');
                }
                
            } else if (social === 'telegram') {
                if (isMobile()) {
                    url = `tg://msg_url?text=${encodedTextForApps}&url=${encodedUrl}`;
                    window.location.href = url;
                } else {
                    url = `https://t.me/share/url?url=${encodedUrl}&text=${encodedTextForApps}`;
                    window.open(url, '_blank');
                }

            } else if (social === 'facebook') {
                url = `https://www.facebook.com/sharer/sharer.php?u=${encodedUrl}&quote=${encodedPromptOnly}`;
                window.open(url, '_blank');

            } else if (social === 'instagram') {
                navigator.clipboard.writeText(shareTextForInstagram).then(() => {
                     window.open('https://www.instagram.com', '_blank');
                });
            }
        });
    });

});