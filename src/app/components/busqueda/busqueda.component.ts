import { Component } from '@angular/core';
import { Router, ActivatedRoute } from '@angular/router';
import { PeliculaService } from '../../services/pelicula.service';
import { FavoritosService } from '../../services/favoritos.service';
import { FormsModule } from '@angular/forms';
import { CommonModule } from '@angular/common'; 
import { RouterModule } from '@angular/router'; 
import { IPelicula } from '../../models/ipeliculas';
import { FechaPipe } from '../../pipes/fecha.pipe';

@Component({
  selector: 'app-busqueda',
  standalone: true,
  imports: [FormsModule, CommonModule, RouterModule, FechaPipe], 
  templateUrl: './busqueda.component.html',
  styleUrls: ['./busqueda.component.css']
})
export class BusquedaComponent {
  titulo: string = '';
  peliculas: IPelicula[] = [];
  error: string = '';
  cargando: boolean = false;
  
  // NUEVO: Para películas destacadas
  peliculasRecomendadas: any[] = [];
  cargandoRecomendadas: boolean = true;
  
  // NUEVO: Para búsqueda rápida
  sugerenciasRapidas: string[] = ['Inception', 'Stranger Things', 'The Batman', 'Avengers', 'The Witcher'];
  
  // NUEVO: Controla si ya se realizó una búsqueda
  busquedaRealizada: boolean = false;

  // ===== NUEVO: Para Favoritos =====
  peliculasFavoritas: IPelicula[] = [];
  mostrarFavoritos: boolean = false;

  // ===== NUEVO: Para controlar búsqueda automática desde bienvenida =====
  busquedaAutomaticaRealizada: boolean = false;

  constructor(
    private peliculaService: PeliculaService,
    private favoritosService: FavoritosService,
    private router: Router,
    private route: ActivatedRoute  // ← AÑADIDO: Para leer parámetros de URL
  ) {
    this.cargarPeliculasRecomendadas();
    this.cargarFavoritos();  // Cargar favoritos al iniciar
    this.verificarParametros();  // ← AÑADIDO: Verificar parámetros al iniciar
  }

  // ===== NUEVO: Verificar parámetros de navegación desde bienvenida =====
  verificarParametros(): void {
    this.route.queryParams.subscribe(params => {
      const mostrarDestacadas = params['mostrarDestacadas'];
      
      // Evitar ejecutar múltiples veces
      if (this.busquedaAutomaticaRealizada) return;
      
      if (mostrarDestacadas === 'peliculas') {
        this.busquedaAutomaticaRealizada = true;
        // Mostrar sección de películas destacadas haciendo scroll
        setTimeout(() => {
          const destacadasSection = document.querySelector('.peliculas-destacadas-section');
          if (destacadasSection) {
            destacadasSection.scrollIntoView({ behavior: 'smooth' });
          }
          // Mostrar mensaje de bienvenida
          this.mostrarMensajeTemporal('🎬 ¡Descubre nuestras películas recomendadas!');
        }, 500);
      } 
      else if (mostrarDestacadas === 'series') {
        this.busquedaAutomaticaRealizada = true;
        // Buscar series automáticamente
        this.titulo = 'series';
        this.buscarPeliculas();
        this.mostrarMensajeTemporal('📺 Mostrando series populares');
      }
    });
  }

  // ===== FUNCIÓN EXISTENTE MODIFICADA =====
  buscarPeliculas() {
    if (!this.titulo.trim()) {
      this.error = 'Por favor ingresa un título para buscar';
      return;
    }

    this.cargando = true;
    this.error = '';
    this.busquedaRealizada = true;
    this.peliculas = [];
    this.mostrarFavoritos = false; // Ocultar favoritos al buscar

    this.peliculaService.buscarPeliculas(this.titulo).subscribe(
      (data) => {
        this.cargando = false;
        if (data && data.length > 0) {
          this.peliculas = data;
        } else {
          this.error = 'No se encontraron películas o series con ese título';
        }
      },
      (error) => {
        this.cargando = false;
        this.error = 'Hubo un error al obtener los datos';
        console.error(error);
      }
    );
  }

  // ===== NUEVA FUNCIÓN: Buscar películas destacadas =====
  cargarPeliculasRecomendadas() {
    this.cargandoRecomendadas = true;
    const busquedasDestacadas = ['Batman', 'Harry Potter', 'Star Wars', 'Lord of the Rings'];
    
    const promesas = busquedasDestacadas.map(busqueda => {
      return this.peliculaService.buscarPeliculas(busqueda).toPromise();
    });

    Promise.all(promesas)
      .then(resultados => {
        this.peliculasRecomendadas = [];
        resultados.forEach(res => {
          if (res && res.length > 0) {
            // Agregar la primera película de cada búsqueda
            this.peliculasRecomendadas.push(res[0]);
          }
        });
        this.cargandoRecomendadas = false;
      })
      .catch(error => {
        console.error('Error cargando recomendaciones:', error);
        this.cargandoRecomendadas = false;
      });
  }

  // ===== NUEVA FUNCIÓN: Búsqueda rápida con chips =====
  buscarRapido(termino: string) {
    this.titulo = termino;
    this.buscarPeliculas();
  }

  // ===== NUEVA FUNCIÓN: Limpiar búsqueda =====
  limpiarBusqueda() {
    this.titulo = '';
    this.peliculas = [];
    this.busquedaRealizada = false;
    this.error = '';
    this.mostrarFavoritos = false;  // Ocultar favoritos al limpiar
    this.busquedaAutomaticaRealizada = false;  // Resetear bandera
    this.cargarPeliculasRecomendadas(); // Recargar destacadas
  }

  // ===== NUEVO: Cargar lista de favoritos =====
  cargarFavoritos() {
    this.peliculasFavoritas = this.favoritosService.obtenerFavoritos();
  }

  // ===== NUEVO: Alternar vista de favoritos =====
  alternarMostrarFavoritos() {
    this.mostrarFavoritos = !this.mostrarFavoritos;
    if (this.mostrarFavoritos) {
      // Recargar favoritos frescos antes de mostrar
      this.cargarFavoritos();
      // Limpiar resultados de búsqueda
      this.peliculas = [];
      this.busquedaRealizada = false;
      this.error = '';
      this.busquedaAutomaticaRealizada = false;
    }
  }

  // ===== NUEVO: Navegar a detalle de película =====
  irADetalle(imdbID: string) {
    this.router.navigate(['/detalle', imdbID]);
  }

  // ===== NUEVO: Verificar si una película es favorita =====
  esFavorita(imdbID: string): boolean {
    return this.favoritosService.esFavorito(imdbID);
  }

  // ===== NUEVO: Alternar favorito desde la búsqueda =====
  toggleFavorito(event: Event, pelicula: IPelicula) {
    event.stopPropagation(); // Evitar que se active el click de la tarjeta
    this.favoritosService.alternarFavorito(pelicula);
    this.cargarFavoritos(); // Actualizar lista local
    
    // Mostrar mensaje temporal
    const esFav = this.favoritosService.esFavorito(pelicula.imdbID);
    this.mostrarMensajeTemporal(esFav ? '✓ Añadido a favoritos' : '✗ Eliminado de favoritos');
  }

  // ===== NUEVO: Mostrar mensaje temporal =====
  mostrarMensajeTemporal(mensaje: string) {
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