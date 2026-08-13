/* =========================================================
   LAURA — PLACE EMPREENDIMENTOS
   PRESENTATION CONTROLS
   ========================================================= */

document.addEventListener("DOMContentLoaded", () => {

    const slides = Array.from(
        document.querySelectorAll(".slide")
    );

    if (!slides.length) return;


    /* =====================================================
       CURRENT SLIDE
       ===================================================== */

    let currentSlide = slides.findIndex(
        slide => slide.classList.contains("is-active")
    );

    if (currentSlide === -1) {

        currentSlide = 0;

        slides[0].classList.add("is-active");

    }


    /* =====================================================
       TUTORIAL
       ===================================================== */

    const tutorialModal =
        document.getElementById(
            "presentationTutorial"
        );

    const startPresentationButton =
        document.getElementById(
            "startPresentation"
        );


    function isTutorialOpen() {

        return (
            tutorialModal &&
            tutorialModal.classList.contains("is-open")
        );

    }


    function closeTutorial() {

        if (!tutorialModal) return;


        tutorialModal.classList.remove(
            "is-open"
        );


        tutorialModal.setAttribute(
            "aria-hidden",
            "true"
        );

    }


    /* =====================================================
       FULLSCREEN
       ===================================================== */

    async function enterFullscreen() {

        const element =
            document.documentElement;


        try {

            if (element.requestFullscreen) {

                await element.requestFullscreen();

            } else if (
                element.webkitRequestFullscreen
            ) {

                await element.webkitRequestFullscreen();

            }

        } catch (error) {

            /*
                Se o navegador bloquear fullscreen,
                a apresentação continua normalmente.
            */

            console.warn(
                "Não foi possível ativar tela cheia:",
                error
            );

        }

    }


    /* =====================================================
       START PRESENTATION
       ===================================================== */

    async function startPresentation() {

        /*
            requestFullscreen precisa acontecer
            diretamente após uma ação do usuário.
        */

        await enterFullscreen();


        closeTutorial();


        /*
            Remove foco do botão depois que o modal fecha.
        */

        if (
            document.activeElement &&
            typeof document.activeElement.blur === "function"
        ) {

            document.activeElement.blur();

        }

    }


    if (startPresentationButton) {

        startPresentationButton.addEventListener(
            "click",
            event => {

                event.stopPropagation();

                startPresentation();

            }
        );

    }


    /*
        Coloca o foco no botão principal
        assim que a página abre.
    */

    if (
        tutorialModal &&
        startPresentationButton
    ) {

        requestAnimationFrame(() => {

            startPresentationButton.focus();

        });

    }


    /* =====================================================
       PROGRESS ELEMENTS
       ===================================================== */

    const progress =
        document.getElementById(
            "presentationProgress"
        );

    const progressFill =
        document.getElementById(
            "presentationProgressFill"
        );

    const progressBubble =
        document.getElementById(
            "presentationProgressBubble"
        );

    const progressCurrent =
        document.getElementById(
            "presentationProgressCurrent"
        );

    const progressTotal =
        document.getElementById(
            "presentationProgressTotal"
        );


    let progressHideTimeout = null;


    /* =====================================================
       NUMBER FORMAT
       ===================================================== */

    function formatSlideNumber(number) {

        return String(number).padStart(
            2,
            "0"
        );

    }


    /* =====================================================
       UPDATE PROGRESS
       ===================================================== */

    function updateSlideProgress(index) {

        if (
            !progress ||
            !progressFill ||
            !progressCurrent ||
            !progressTotal
        ) {
            return;
        }


        const slideNumber =
            index + 1;


        const totalSlides =
            slides.length;


        progressCurrent.textContent =
            formatSlideNumber(
                slideNumber
            );


        progressTotal.textContent =
            formatSlideNumber(
                totalSlides
            );


        const percentage =
            totalSlides <= 1
                ? 100
                : (
                    index /
                    (totalSlides - 1)
                ) * 100;


        progressFill.style.width =
            `${percentage}%`;

    }


    /* =====================================================
       SHOW PROGRESS
       ===================================================== */

    function showPresentationProgress() {

        if (
            !progress ||
            isTutorialOpen()
        ) {
            return;
        }


        clearTimeout(
            progressHideTimeout
        );


        progress.classList.add(
            "is-visible"
        );


        progress.setAttribute(
            "aria-hidden",
            "false"
        );

    }


    /* =====================================================
       HIDE PROGRESS
       ===================================================== */

    function hidePresentationProgress() {

        if (!progress) return;


        clearTimeout(
            progressHideTimeout
        );


        progressHideTimeout =
            setTimeout(() => {

                progress.classList.remove(
                    "is-visible"
                );


                progress.setAttribute(
                    "aria-hidden",
                    "true"
                );

            }, 180);

    }


    /* =====================================================
       MOVE PROGRESS BUBBLE
       ===================================================== */

    function moveProgressBubble(event) {

        if (
            !progressBubble ||
            !progress ||
            isTutorialOpen()
        ) {
            return;
        }


        showPresentationProgress();


        const bubbleHalfWidth =
            progressBubble.offsetWidth / 2;


        const safeMargin =
            bubbleHalfWidth + 12;


        const x =
            Math.min(
                window.innerWidth -
                safeMargin,

                Math.max(
                    safeMargin,
                    event.clientX
                )
            );


        progressBubble.style.left =
            `${x}px`;

    }


    /* =====================================================
       PROGRESS EVENTS
       ===================================================== */

    if (progress) {

        progress.addEventListener(
            "mousemove",
            moveProgressBubble
        );


        progress.addEventListener(
            "mouseenter",
            event => {

                moveProgressBubble(
                    event
                );

            }
        );


        progress.addEventListener(
            "mouseleave",
            () => {

                hidePresentationProgress();

            }
        );


        progress.addEventListener(
            "click",
            event => {

                event.stopPropagation();

            }
        );

    }


    /* =====================================================
       SHOW SLIDE
       ===================================================== */

    function showSlide(index) {

        if (
            index < 0 ||
            index >= slides.length ||
            index === currentSlide
        ) {
            return;
        }


        const previousSlide =
            slides[currentSlide];


        const nextSlide =
            slides[index];


        previousSlide.classList.remove(
            "is-active"
        );


        nextSlide.classList.remove(
            "is-active"
        );


        void nextSlide.offsetWidth;


        nextSlide.classList.add(
            "is-active"
        );


        currentSlide =
            index;


        updateSlideProgress(
            currentSlide
        );

    }


    /* =====================================================
       NEXT / PREVIOUS
       ===================================================== */

    function nextSlide() {

        showSlide(
            currentSlide + 1
        );

    }


    function previousSlide() {

        showSlide(
            currentSlide - 1
        );

    }


    /* =====================================================
       KEYBOARD
       ===================================================== */

    document.addEventListener(
        "keydown",
        event => {

            /*
                Enquanto tutorial estiver aberto,
                setinhas não controlam os slides.
            */

            if (isTutorialOpen()) {

                /*
                    Enter também inicia,
                    caso o botão esteja focado.
                */

                return;

            }


            if (
                event.key === "ArrowRight"
            ) {

                event.preventDefault();

                nextSlide();

            }


            if (
                event.key === "ArrowLeft"
            ) {

                event.preventDefault();

                previousSlide();

            }

        }
    );


    /* =====================================================
       CLICK NAVIGATION
       ===================================================== */

    document.addEventListener(
        "click",
        event => {

            /*
                Tutorial aberto = nenhuma navegação
                por clique na apresentação.
            */

            if (isTutorialOpen()) {
                return;
            }


            const interactiveElement =
                event.target.closest(
                    `
                        button,
                        a,
                        input,
                        textarea,
                        select,
                        [data-no-slide-nav]
                    `
                );


            if (interactiveElement) {
                return;
            }


            const clickX =
                event.clientX;


            const screenMiddle =
                window.innerWidth / 2;


            if (
                clickX <
                screenMiddle
            ) {

                previousSlide();

            } else {

                nextSlide();

            }

        }
    );


    /* =====================================================
       INITIAL PROGRESS
       ===================================================== */

    updateSlideProgress(
        currentSlide
    );


    /* =====================================================
       PUBLIC CONTROLS
       ===================================================== */

    window.LauraPresentation = {

        next:
            nextSlide,

        previous:
            previousSlide,

        goTo:
            showSlide,

        start:
            startPresentation,


        getCurrentSlide:
            () =>
                currentSlide + 1,


        getTotalSlides:
            () =>
                slides.length

    };

});