function preventImageAction(event: Event) {
  if (event.target instanceof Element && event.target.closest('img, canvas')) {
    event.preventDefault();
  }
}

document.addEventListener('contextmenu', preventImageAction);
document.addEventListener('dragstart', preventImageAction);
