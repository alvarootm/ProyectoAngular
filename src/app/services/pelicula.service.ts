import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { map } from 'rxjs/operators';
import { IPelicula } from '../models/ipeliculas';

@Injectable({
  providedIn: 'root'
})
export class PeliculaService {
  private apiKey: string = '4988f59e';
  private url: string = 'https://www.omdbapi.com/';

  constructor(private http: HttpClient) {}

  // ===== BÚSQUEDA DE PELÍCULAS =====
  buscarPeliculas(titulo: string, tipo: 'movie' | 'series' | 'all' = 'all'): Observable<IPelicula[]> {
    let parametros = `?apikey=${this.apiKey}&s=${titulo}`;

    if (tipo !== 'all') {
      parametros += `&type=${tipo}`;
    }

    return this.http.get<any>(this.url + parametros).pipe(
      map((response) => response.Search ? response.Search as IPelicula[] : []) 
    );
  }

  // ===== OBTENER DETALLES DE UNA PELÍCULA =====
  obtenerDetalles(id: string): Observable<IPelicula> {
    return this.http.get<IPelicula>(`${this.url}?apikey=${this.apiKey}&i=${id}`);
  }

  // ===== OBTENER PELÍCULA POR ID (con Response incluido) =====
  obtenerPeliculaPorId(imdbID: string): Observable<any> {
    const parametros = `?apikey=${this.apiKey}&i=${imdbID}`; 
    return this.http.get<any>(this.url + parametros);
  }

  // ===== NUEVO: OBTENER PELÍCULAS SIMILARES =====
  // Basado en el título, busca películas relacionadas (excluye la actual)
  obtenerPeliculasSimilares(titulo: string, peliculaActualId?: string): Promise<IPelicula[]> {
    // Extraer palabra clave del título (primeras 2 palabras)
    const palabrasClave = titulo.split(' ').slice(0, 2).join(' ');
    
    return new Promise((resolve) => {
      this.buscarPeliculas(palabrasClave).subscribe({
        next: (data) => {
          if (data && data.length > 0) {
            // Filtrar para que no incluya la misma película
            let similares = data.filter(p => p.Title !== titulo);
            
            // Si se proporciona un ID, también filtrar por él
            if (peliculaActualId) {
              similares = similares.filter(p => p.imdbID !== peliculaActualId);
            }
            
            // Limitar a 4 resultados
            resolve(similares.slice(0, 4));
          } else {
            resolve([]);
          }
        },
        error: () => {
          console.error('Error obteniendo películas similares');
          resolve([]);
        }
      });
    });
  }

  // ===== NUEVO: OBTENER RECOMENDACIONES POR GÉNERO (opcional, más avanzado) =====
  // Nota: OMDB no permite buscar por género directamente, esta función
  // busca por palabras clave relacionadas
  obtenerRecomendacionesPorGenero(genero: string, tituloActual: string, idActual?: string): Promise<IPelicula[]> {
    // Extraer primera palabra del género (ej: "Action, Adventure" -> "Action")
    const generoPrincipal = genero.split(',')[0].trim();
    
    return new Promise((resolve) => {
      this.buscarPeliculas(generoPrincipal).subscribe({
        next: (data) => {
          if (data && data.length > 0) {
            // Filtrar para excluir la película actual
            let recomendaciones = data.filter(p => p.Title !== tituloActual);
            
            if (idActual) {
              recomendaciones = recomendaciones.filter(p => p.imdbID !== idActual);
            }
            
            resolve(recomendaciones.slice(0, 4));
          } else {
            // Fallback: buscar por "movie" si no hay resultados
            this.buscarPeliculas('movie').subscribe({
              next: (fallbackData) => {
                const fallback = fallbackData.filter(p => p.Title !== tituloActual);
                resolve(fallback.slice(0, 4));
              },
              error: () => resolve([])
            });
          }
        },
        error: () => resolve([])
      });
    });
  }
}