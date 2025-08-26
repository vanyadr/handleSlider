export class HandleSlider {
   constructor(selector, qtyPerScreen, qtyToSlide) {
      this.sliderWindow = document.querySelector(selector);
      this.sliderFlex = this.sliderWindow.querySelector(".slider-container");
      this.slides = this.sliderWindow.querySelectorAll(".slide");
      this.prev = this.sliderWindow.querySelector(".prev-btn");
      this.next = this.sliderWindow.querySelector(".next-btn");
      this.slidesQty = this.slides.length;
      this.slidesPerScreen = qtyPerScreen;
      this.slidesToSlide = qtyToSlide;
      this.slidesGap = parseFloat(window.getComputedStyle(this.sliderFlex).columnGap);
      this.offset = 0;
      this.slideIndex = 0;
      this.maxOffset = 0;
      this.swipeXStart = 0;
      this.swipeXEnd = 0;
      this.swipeXAction = 0;
      this.isSwiping = false;
      this.touchId = null;
      this.slideWidth = this.calcSlideWidth();
      this.init();
   }

   calcSlideWidth() {
      return (this.sliderWindow.clientWidth - (this.slidesPerScreen - 1) * this.slidesGap) / this.slidesPerScreen;
   }
   isOurTouch(e) {
      if (!this.touchId) return true;

      for (let i = 0; i < e.changedTouches.length; i++) {
         if (e.changedTouches[i].identifier === this.touchId) {
            return true;
         }
      }
      return false;
   }
   init() {
      const flexWidth = this.slideWidth * this.slidesQty + this.slidesGap * (this.slidesQty - 1);

      this.sliderFlex.style.cssText = `
            width: ${flexWidth}px;
            transform: translate3d(0, 0, 0);
            transition: 0.3s all ease;
        `;
      this.maxOffset = (this.slideWidth + this.slidesGap) * (this.slidesQty - this.slidesPerScreen);
   }
   setSlidesPerScreen(num) {
      this.slidesPerScreen = num;
      this.slidesGap = parseFloat(window.getComputedStyle(this.sliderFlex).columnGap);
      this.slideWidth = this.calcSlideWidth();

      this.init();
   }
   moveSlider() {
      this.prev.addEventListener("click", () => this.slideMinus());
      this.next.addEventListener("click", () => this.slidePlus());
      this.sliderFlex.addEventListener("touchstart", (e) => this.swipeStart(e));
      this.sliderFlex.addEventListener("touchmove", (e) => this.swipeAction(e));
      this.sliderFlex.addEventListener("touchend", (e) => this.swipeEnd(e));
      this.sliderFlex.addEventListener("touchcancel", (e) => this.swipeEnd(e));
   }

   render() {
      this.sliderFlex.style.transform = `translate3d(-${this.offset}px, 0, 0)`;
   }
   slidePlus() {
      if (this.slideIndex === this.slidesQty - this.slidesPerScreen) {
         return;
      } else {
         this.slideIndex += this.slidesToSlide;
         this.offset = (this.slideWidth + this.slidesGap) * this.slideIndex;
      }

      this.render();
   }
   slideMinus() {
      if (this.slideIndex === 0) {
         return;
      } else {
         this.slideIndex -= this.slidesToSlide;
      }
      this.offset = (this.slideWidth + this.slidesGap) * this.slideIndex;

      this.render();
   }
   swipeStart(e) {
      if (this.isSwiping || e.touches.length > 1) {
         return;
      }

      e.preventDefault();

      this.isSwiping = true;
      this.touchId = e.changedTouches[0].identifier;
      this.swipeXStart = e.changedTouches[0].clientX;
      this.swipeXAction = e.changedTouches[0].clientX;
      this.sliderFlex.style.transition = "none";
   }
   swipeAction(e) {
      if (!this.isSwiping || !this.isOurTouch(e)) return;

      e.preventDefault();

      this.offset += this.swipeXAction - e.changedTouches[0].clientX;
      this.swipeXAction = e.changedTouches[0].clientX;

      if (this.offset < 0) this.offset = 0;
      if (this.offset > this.maxOffset) this.offset = this.maxOffset;

      this.render();
   }
   swipeEnd(e) {
      if (!this.isSwiping || !this.isOurTouch(e)) return;

      e.preventDefault();

      this.isSwiping = false;
      this.touchId = null;
      this.swipeXEnd = e.changedTouches[0].clientX;
      this.sliderFlex.style.transition = "0.3s all ease";

      this.slideIndex += Math.round((this.swipeXStart - this.swipeXEnd) / (this.slideWidth + this.slidesGap));

      if (this.slideIndex > this.slidesQty - this.slidesPerScreen) {
         this.slideIndex = this.slidesQty - this.slidesPerScreen;
         this.offset = (this.slideWidth + this.slidesGap) * this.slideIndex;
      } else if (this.slideIndex < 0) {
         this.slideIndex = 0;
         this.offset = 0;
      } else {
         this.offset = (this.slideWidth + this.slidesGap) * this.slideIndex;
      }

      this.render();
   }
}
