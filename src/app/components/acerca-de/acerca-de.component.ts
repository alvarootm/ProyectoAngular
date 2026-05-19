import { Component } from '@angular/core';

@Component({
  selector: 'app-acerca-de',
  standalone: false,
  templateUrl: './acerca-de.component.html',
  styleUrl: './acerca-de.component.css'
})
export class AcercaDeComponent {

  // ===== COMPARTIR EN TWITTER =====
  compartirEnTwitter(): void {
    const url = encodeURIComponent(window.location.href);
    const text = encodeURIComponent('¡Descubre PelículasApp! La mejor app para buscar películas y series 🎬');
    window.open(`https://twitter.com/intent/tweet?text=${text}&url=${url}`, '_blank');
  }

  // ===== COMPARTIR EN FACEBOOK =====
  compartirEnFacebook(): void {
    const url = encodeURIComponent(window.location.href);
    window.open(`https://www.facebook.com/sharer/sharer.php?u=${url}`, '_blank');
  }

  // ===== COMPARTIR EN LINKEDIN =====
  compartirEnLinkedIn(): void {
    const url = encodeURIComponent(window.location.href);
    const title = encodeURIComponent('PelículasApp');
    const summary = encodeURIComponent('Busca películas y series, guarda favoritos y descubre recomendaciones personalizadas.');
    window.open(`https://www.linkedin.com/shareArticle?mini=true&url=${url}&title=${title}&summary=${summary}`, '_blank');
  }

  // ===== COMPARTIR EN WHATSAPP =====
  compartirEnWhatsApp(): void {
    const url = encodeURIComponent(window.location.href);
    const text = encodeURIComponent('¡Mira PelículasApp! 🎬 Busca películas y series fácilmente: ');
    window.open(`https://wa.me/?text=${text}${url}`, '_blank');
  }

  // ===== COPIAR ENLACE AL PORTAPAPELES =====
  copiarEnlace(): void {
    const url = window.location.href;
    navigator.clipboard.writeText(url).then(() => {
      this.mostrarMensajeTemporal('📋 ¡Enlace copiado al portapapeles!');
    }).catch(() => {
      this.mostrarMensajeTemporal('❌ No se pudo copiar el enlace');
    });
  }

  // ===== MOSTRAR MENSAJE TEMPORAL =====
  mostrarMensajeTemporal(mensaje: string): void {
    const toast = document.createElement('div');
    toast.className = 'toast-mensaje';
    toast.textContent = mensaje;
    document.body.appendChild(toast);
    
    setTimeout(() => {
      toast.classList.add('mostrar');
      setTimeout(() => {
        toast.classList.remove('mostrar');
        setTimeout(() => toast.remove(), 300);
      }, 2000);
    }, 10);
  }
}