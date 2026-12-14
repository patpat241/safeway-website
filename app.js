    const menuButton = document.querySelector('.menu-button');
    const nav = document.querySelector('#main-nav');
    const header = document.querySelector('.nav');
    let previousScrollY = window.scrollY;
    let scrollTicking = false;
    window.addEventListener('scroll', () => {
      if (scrollTicking) return;
      scrollTicking = true;
      window.requestAnimationFrame(() => {
        const currentY = window.scrollY;
        const direction = currentY - previousScrollY;
        if (currentY < 48 || direction < -6 || nav.classList.contains('open')) {
          header.classList.remove('nav-hidden');
          header.inert = false;
        } else if (direction > 6) {
          header.classList.add('nav-hidden');
          header.inert = true;
        }
        previousScrollY = currentY;
        scrollTicking = false;
      });
    }, { passive: true });
    menuButton.addEventListener('click', () => {
      const isOpen = nav.classList.toggle('open');
      header.classList.remove('nav-hidden');
      header.inert = false;
      menuButton.setAttribute('aria-expanded', String(isOpen));
      menuButton.setAttribute('aria-label', isOpen ? 'Close navigation' : 'Open navigation');
      menuButton.textContent = isOpen ? '×' : '☰';
    });
    function closeNavigation({ returnFocus = false } = {}) {
      if (!nav.classList.contains('open')) return;
      nav.classList.remove('open');
      header.classList.remove('nav-hidden');
      header.inert = false;
      menuButton.setAttribute('aria-expanded', 'false');
      menuButton.setAttribute('aria-label', 'Open navigation');
      menuButton.textContent = '☰';
      if (returnFocus) menuButton.focus();
    }
    document.addEventListener('keydown', event => {
      if (event.key === 'Escape') closeNavigation({ returnFocus: true });
    });
    document.addEventListener('pointerdown', event => {
      if (nav.classList.contains('open') && !header.contains(event.target)) closeNavigation();
    });
    window.addEventListener('resize', () => {
      if (window.innerWidth > 900) closeNavigation();
    }, { passive: true });
    nav.querySelectorAll('a').forEach(link => link.addEventListener('click', () => {
      closeNavigation();
    }));
    if ('IntersectionObserver' in window) {
      const sectionLinks = [...document.querySelectorAll('.nav-links a[href^="#"]')];
      const sectionObserver = new IntersectionObserver(entries => {
        entries.forEach(entry => {
          if (!entry.isIntersecting) return;
          sectionLinks.forEach(link => {
            if (link.hash === `#${entry.target.id}`) link.setAttribute('aria-current', 'location');
            else link.removeAttribute('aria-current');
          });
        });
      }, { rootMargin: '-25% 0px -65% 0px' });
      sectionLinks.forEach(link => {
        const section = document.querySelector(link.hash);
        if (section) sectionObserver.observe(section);
      });
    }
    const mobileSlides = [
      {label:'Driver dashboard',title:'See the essentials at a glance.',description:"The home screen provides an overview of the driver's current road status, available GPS speed information, configurable speed threshold, recent activity, and detection summary.",alt:'SAFEWAY driver dashboard showing road status and available speed information.',points:['Road status and GPS speed, when available','Driver-set speed threshold','Recent activity and detection summary'],image:'home.png'},
      {label:'Pothole detection',title:'See a pothole detected in the road.',description:'This actual SAFEWAY session screen shows a pothole captured by the camera and marked by the detection model, alongside its recorded category and severity.',alt:'SAFEWAY session detail showing a road pothole outlined by the detection model with a high severity label.',points:['Actual road image from a session','Pothole highlighted by the detection model','Recorded severity and confidence details'],image:'alert-detail-new.png'},
      {label:'Session history',title:'Keep a record of what happened.',description:'Session history lets users revisit recorded drives, inspect trip duration and distance, and review available alerts and saved detections.',alt:'SAFEWAY session history showing recorded drives and trip summaries.',points:['Recorded session list','Duration and distance details','Available alerts and saved detections'],image:'session-history.png'},
      {label:'Settings',title:'Make the experience your own.',description:'Users can manage available device preferences, GPS access, foreground hazard alerts, dark mode, vibration, voice alerts, and detection image settings.',alt:'SAFEWAY settings for location, alerts, appearance, and detection images.',points:['GPS and foreground alert settings','Voice, vibration, and appearance','Detection image preferences'],image:'settings.png'},
      {label:'Community map',title:'Explore shared road observations.',description:'The community map provides a location-based view of available shared hazard observations, allowing users to explore recorded reports by area.',alt:'SAFEWAY community map with shared hazard observations.',points:['Map and list views where available','Type and severity filters','Approximate report locations'],image:'community-map.png'},
      {label:'My reports',title:'Your saved road observations.',description:'Users can revisit available saved reports and inspect the road observations associated with their records.',alt:'SAFEWAY My Reports screen showing saved road observations.',points:['Personal report history','Available severity and location','Links to report details'],image:'my-reports.png'},
      {label:'Report details',title:'Understand what a report includes.',description:'The report details screen presents available information about an individual observation, including its reported category, severity, location, and other recorded details.',alt:'SAFEWAY community report details with category, severity, and approximate position.',points:['Reported category and severity','Approximate recorded position','Reporting session details'],image:'community-report.png'},
      {label:'Trip details',title:'Review the details of a recorded drive.',description:'Users can examine a recorded session and its associated observations, including available trip information and detection details.',alt:'SAFEWAY recorded trip details and associated observations.',points:['Trip duration and distance','Severity summary','Saved detection details'],image:'session-details.png'},
      {label:'Trip map',title:'See the journey on a map.',description:'The trip map presents available mapped locations associated with a recorded journey, helping users explore the spatial context of their trip observations.',alt:'SAFEWAY map showing available locations associated with a recorded trip.',points:['Map view of a selected journey','Available observation locations','Approximate spatial context'],image:'trip-map.png'}
    ];
    const dashboardSlides = [
      {title:'Analytics',description:'The analytics page presents available detection statistics, severity distribution, recorded activity, and other system summaries.',alt:'SAFEWAY analytics page with detection statistics, severity distribution, and activity summaries.',image:'analytics.png'},
      {title:'Alerts and sessions',description:'Administrators can review available alerts and their associated recorded sessions, including relevant observation and trip details.',alt:'SAFEWAY administrator alerts and sessions view.',image:'alerts-and-sessions.png'},
      {title:'Hazard map',description:'The map allows administrators to explore recorded hazard locations and use available filters to examine mapped reports.',alt:'SAFEWAY administrator hazard map with mapped reports and filters.',image:'hazard-map.png'},
      {title:'User accounts',description:"Authorized administrators can view available account information and manage eligible user records according to the system's permissions.",alt:'SAFEWAY administrator user account list with private identifiers masked.',image:'users.png'}
    ];
    function initializeCarousel(root, slides, imageSelector, labelPrefix) {
      const image = root.querySelector(imageSelector);
      const title = root.querySelector('[data-slide-title]');
      const description = root.querySelector('[data-slide-description]');
      const number = root.querySelector('[data-slide-number]');
      const points = root.querySelector('[data-slide-points]');
      const indicators = root.querySelector('[data-indicators]');
      let current = 0;
      let transitionTimer = 0;
      let transitionToken = 0;
      function preload(index) {
        const slide = slides[(index + slides.length) % slides.length];
        const imageLoader = new Image();
        imageLoader.src = `assets/${labelPrefix === 'app' ? 'app-screenshots' : 'dashboard-screenshots'}/${slide.image}`;
      }
      function render(nextIndex) {
        const previous = current;
        const target = (nextIndex + slides.length) % slides.length;
        if (target === previous) return;
        const forwardSteps = (target - previous + slides.length) % slides.length;
        const direction = forwardSteps <= slides.length / 2 ? 1 : -1;
        current = target;
        const slide = slides[current];
        const token = ++transitionToken;
        window.clearTimeout(transitionTimer);
        image.classList.remove('slide-out-left','slide-out-right','slide-from-left','slide-from-right');
        image.classList.add(direction > 0 ? 'slide-out-left' : 'slide-out-right');
        transitionTimer = window.setTimeout(() => {
          if (token !== transitionToken) return;
          image.src = `assets/${labelPrefix === 'app' ? 'app-screenshots' : 'dashboard-screenshots'}/${slide.image}`;
          image.alt = slide.alt;
          title.textContent = slide.title;
          description.textContent = slide.description;
          number.textContent = String(current + 1).padStart(2, '0');
          if (points) points.replaceChildren(...slide.points.map(point => {const li=document.createElement('li');li.textContent=point;return li;}));
          [...indicators.children].forEach((button,index) => {
            button.classList.toggle('active',index===current);
            button.setAttribute('aria-current',index===current?'true':'false');
          });
          image.classList.remove('slide-out-left','slide-out-right');
          image.classList.add(direction > 0 ? 'slide-from-right' : 'slide-from-left');
          image.getBoundingClientRect();
          window.requestAnimationFrame(() => image.classList.remove('slide-from-left','slide-from-right'));
          preload(current + 1);
        }, 180);
      }
      slides.forEach((slide,index) => {
        const button=document.createElement('button');
        button.type='button';
        button.className='carousel-dot'+(index===0?' active':'');
        button.setAttribute('aria-label',`Go to ${labelPrefix} screen ${index+1}: ${slide.label||slide.title}`);
        button.setAttribute('aria-current',index===0?'true':'false');
        button.addEventListener('click',()=>render(index));
        indicators.append(button);
      });
      const swipeSurface=root.querySelector(labelPrefix==='app'?'.mobile-carousel-visual':'.dashboard-carousel-visual');
      let startX=null;
      swipeSurface.addEventListener('keydown', event => {
        if (event.key === 'ArrowRight' || event.key === 'ArrowLeft') {
          event.preventDefault();
          render(current + (event.key === 'ArrowRight' ? 1 : -1));
        } else if (event.key === 'Home' || event.key === 'End') {
          event.preventDefault();
          render(event.key === 'Home' ? 0 : slides.length - 1);
        }
      });
      swipeSurface.addEventListener('pointerdown',event=>{startX=event.clientX;swipeSurface.setPointerCapture?.(event.pointerId);});
      swipeSurface.addEventListener('pointerup',event=>{if(startX===null)return;const delta=event.clientX-startX;if(Math.abs(delta)>45)render(current+(delta<0?1:-1));startX=null;});
      swipeSurface.addEventListener('pointercancel',()=>{startX=null;});
      preload(1);
      let wheelDelta = 0;
      let wheelLocked = false;
      let wheelIdleTimer = 0;
      root.addEventListener('wheel', event => {
        const horizontalDelta = event.shiftKey && Math.abs(event.deltaX) < 1 ? event.deltaY : event.deltaX;
        const isHorizontal = event.shiftKey || Math.abs(horizontalDelta) > Math.abs(event.deltaY) * 0.55;
        if (!isHorizontal || horizontalDelta === 0) return;
        event.preventDefault();
        const scale = event.deltaMode === 1 ? 16 : event.deltaMode === 2 ? window.innerWidth : 1;
        if (!wheelLocked) wheelDelta += horizontalDelta * scale;
        if (!wheelLocked && Math.abs(wheelDelta) >= 28) {
          render(current + (wheelDelta > 0 ? 1 : -1));
          wheelLocked = true;
        }
        window.clearTimeout(wheelIdleTimer);
        wheelIdleTimer = window.setTimeout(() => { wheelDelta = 0; wheelLocked = false; }, 240);
      }, { passive: false });
    }
    document.querySelectorAll('[data-carousel="mobile"]').forEach(root=>initializeCarousel(root,mobileSlides,'.mobile-carousel-visual img','app'));
    document.querySelectorAll('[data-carousel="dashboard"]').forEach(root=>initializeCarousel(root,dashboardSlides,'[data-dashboard-image]','dashboard'));
    document.querySelector('#year').textContent = new Date().getFullYear();
