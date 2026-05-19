import { Component, OnInit } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { PeliculaService } from '../../services/pelicula.service';
import { FavoritosService } from '../../services/favoritos.service';
import { IPelicula } from '../../models/ipeliculas';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-detalle',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './detalle.component.html',
  styleUrls: ['./detalle.component.css']
})
export class DetalleComponent implements OnInit {
  pelicula: IPelicula | null = null;
  error: string = '';
  cargando: boolean = true;
  esFavorito: boolean = false;
  peliculasSimilares: IPelicula[] = [];
  cargandoSimilares: boolean = false;

  constructor(
    private route: ActivatedRoute,
    private router: Router,
    private peliculaService: PeliculaService,
    private favoritosService: FavoritosService
  ) {}

  ngOnInit(): void {
    const imdbID = this.route.snapshot.paramMap.get('id');

    if (imdbID) {
      this.cargando = true;
      this.peliculaService.obtenerPeliculaPorId(imdbID).subscribe(
        (data) => {
          this.cargando = false;
          if (data && data.Response !== 'False') {
            this.pelicula = data;
            this.esFavorito = this.favoritosService.esFavorito(data.imdbID);
            this.cargarPeliculasSimilares(data.Title);
          } else {
            this.error = data?.Error || 'No se encontró la película o serie';
          }
        },
        (error) => {
          this.cargando = false;
          console.error('Error al obtener la película:', error);
          this.error = 'Hubo un error al obtener los detalles. Intenta nuevamente.';
        }
      );
    } else {
      this.cargando = false;
      this.error = 'ID de película no válido';
    }
  }

  // ===== OBTENER CALIFICACIÓN POR FUENTE =====
  getRating(source: string): string {
    if (this.pelicula && this.pelicula.Ratings) {
      const rating = this.pelicula.Ratings.find(r => r.Source === source);
      return rating ? rating.Value : 'No disponible';
    }
    return 'No disponible';
  }

  // ===== CALIFICACIÓN DE IMDb como número =====
  getImdbRatingNumber(): number {
    if (this.pelicula && this.pelicula.imdbRating && this.pelicula.imdbRating !== 'N/A') {
      return parseFloat(this.pelicula.imdbRating);
    }
    return 0;
  }

  // ===== OBTENER ESTRELLAS PARA IMDb =====
  getStars(rating: number): string {
    const fullStars = Math.floor(rating / 2);
    const halfStar = rating % 2 >= 1;
    let stars = '★'.repeat(fullStars);
    if (halfStar) stars += '½';
    stars += '☆'.repeat(5 - Math.ceil(rating / 2));
    return stars;
  }

  // ===== VER TRAILER =====
  verTrailer(): void {
    if (this.pelicula && this.pelicula.Title) {
      const titulo = encodeURIComponent(this.pelicula.Title + ' ' + (this.pelicula.Year || '') + ' trailer oficial');
      window.open(`https://www.youtube.com/results?search_query=${titulo}`, '_blank');
    }
  }

  // ===== ALTERNAR FAVORITO =====
  alternarFavorito(): void {
    if (this.pelicula) {
      this.favoritosService.alternarFavorito(this.pelicula);
      this.esFavorito = this.favoritosService.esFavorito(this.pelicula.imdbID);
      
      // Mostrar mensaje temporal
      const mensaje = this.esFavorito ? '✓ Añadido a favoritos' : '✗ Eliminado de favoritos';
      this.mostrarMensajeTemporal(mensaje);
    }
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

  // ===== CARGAR PELÍCULAS SIMILARES =====
  async cargarPeliculasSimilares(titulo: string): Promise<void> {
    this.cargandoSimilares = true;
    try {
      this.peliculasSimilares = await this.peliculaService.obtenerPeliculasSimilares(titulo);
    } catch (error) {
      console.error('Error cargando similares:', error);
      this.peliculasSimilares = [];
    } finally {
      this.cargandoSimilares = false;
    }
  }

  // ===== IR A DETALLE DE PELÍCULA SIMILAR =====
  irADetalle(imdbID: string): void {
    this.router.navigate(['/detalle', imdbID]);
    window.scrollTo(0, 0);
  }

  // ===== VOLVER A BÚSQUEDA =====
  volverABusqueda(): void {
    this.router.navigate(['/busqueda']);
  }

  // ===== COMPARTIR =====
  compartirPelicula(): void {
    if (this.pelicula) {
      const url = window.location.href;
      const texto = `🎬 "${this.pelicula.Title}" (${this.pelicula.Year}) - Mira esta película/serie`;
      
      if (navigator.share) {
        navigator.share({
          title: this.pelicula.Title,
          text: texto,
          url: url
        }).catch(() => {
          this.copiarAlPortapapeles(url);
        });
      } else {
        this.copiarAlPortapapeles(url);
      }
    }
  }

  // ===== COPIAR AL PORTAPAPELES =====
  copiarAlPortapapeles(texto: string): void {
    navigator.clipboard.writeText(texto).then(() => {
      this.mostrarMensajeTemporal('📋 Enlace copiado');
    }).catch(() => {
      alert('Copia manualmente: ' + texto);
    });
  }
}