import { Component } from '@angular/core';
import { Router } from '@angular/router';
import { PeliculaService } from '../../services/pelicula.service';

@Component({
  selector: 'app-bienvenida',
  standalone: false,
  templateUrl: './bienvenida.component.html',
  styleUrl: './bienvenida.component.css'
})
export class BienvenidaComponent {

  // Lista de películas exitosas y reconocidas (éxitos de taquilla)
  private exitosTaquilla: string[] = [
    'Avengers Endgame',
    'Avatar', 
    'Titanic',
    'Star Wars The Force Awakens',
    'Spider-Man No Way Home',
    'Top Gun Maverick',
    'Barbie',
    'Oppenheimer',
    'Jurassic World',
    'The Lion King',
    'The Avengers',
    'Furious 7',
    'Frozen II',
    'Avengers Infinity War',
    'Black Panther',
    'Harry Potter and the Deathly Hallows Part 2',
    'Star Wars The Last Jedi',
    'Jurassic World Fallen Kingdom',
    'Frozen',
    'Beauty and the Beast',
    'Incredibles 2',
    'The Fate of the Furious',
    'Iron Man 3',
    'Minions',
    'Captain America Civil War',
    'Aquaman',
    'The Lord of the Rings The Return of the King',
    'Skyfall',
    'The Dark Knight Rises',
    'Joker'
  ];

  constructor(
    private router: Router,
    private peliculaService: PeliculaService
  ) {}

  // ===== IR A BÚSQUEDA CON FILTRO DE PELÍCULAS DESTACADAS =====
  irAPeliculasRecomendadas(): void {
    // Navegar a búsqueda con un parámetro especial
    this.router.navigate(['/busqueda'], { queryParams: { mostrarDestacadas: 'peliculas' } });
  }

  // ===== IR A BÚSQUEDA CON FILTRO DE SERIES DESTACADAS =====
  irASeriesRecomendadas(): void {
    // Navegar a búsqueda con un parámetro especial
    this.router.navigate(['/busqueda'], { queryParams: { mostrarDestacadas: 'series' } });
  }

  // ===== IR A DETALLES DE LA PELÍCULA MÁS POPULAR (VERSIÓN 1B) =====
  async irAPeliculaMasPopular(): Promise<void> {
    try {
      // Mostrar mensaje de carga (opcional)
      this.mostrarMensajeTemporal('🎬 Buscando película popular...');
      
      // Seleccionar aleatoriamente una película de la lista de éxitos
      const indiceAleatorio = Math.floor(Math.random() * this.exitosTaquilla.length);
      const peliculaBuscada = this.exitosTaquilla[indiceAleatorio];
      
      // Buscar la película en la API
      const resultados = await this.peliculaService.buscarPeliculas(peliculaBuscada).toPromise();
      
      if (resultados && resultados.length > 0) {
        // Navegar a los detalles de la primera coincidencia
        this.router.navigate(['/detalle', resultados[0].imdbID]);
        this.mostrarMensajeTemporal(`✨ ${resultados[0].Title} - ¡Éxito de taquilla!`);
      } else {
        // Fallback: si la búsqueda falla, usar Inception como respaldo
        await this.fallbackPeliculaPopular();
      }
    } catch (error) {
      console.error('Error cargando película popular:', error);
      await this.fallbackPeliculaPopular();
    }
  }

  // ===== MÉTODO DE FALLBACK POR SI FALLA LA BÚSQUEDA =====
  private async fallbackPeliculaPopular(): Promise<void> {
    try {
      const fallback = await this.peliculaService.buscarPeliculas('Inception').toPromise();
      if (fallback && fallback.length > 0) {
        this.router.navigate(['/detalle', fallback[0].imdbID]);
        this.mostrarMensajeTemporal('🎬 Mostrando película destacada');
      } else {
        alert('No se pudo cargar la película popular en este momento. Intenta más tarde.');
      }
    } catch (error) {
      console.error('Error en fallback:', error);
      alert('Error al cargar la película. Intenta más tarde.');
    }
  }

  // ===== MOSTRAR MENSAJE TEMPORAL (TOAST) =====
  private mostrarMensajeTemporal(mensaje: string): void {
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