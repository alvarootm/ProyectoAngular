import { Injectable } from '@angular/core';
import { IPelicula } from '../models/ipeliculas';

@Injectable({
  providedIn: 'root'
})
export class FavoritosService {
  private favoritosKey = 'peliculas_favoritos';

  constructor() {}

  // Obtener todas las películas favoritas
  obtenerFavoritos(): IPelicula[] {
    const favoritos = localStorage.getItem(this.favoritosKey);
    return favoritos ? JSON.parse(favoritos) : [];
  }

  // Agregar película a favoritos
  agregarFavorito(pelicula: IPelicula): boolean {
    const favoritos = this.obtenerFavoritos();
    
    // Verificar si ya existe
    const existe = favoritos.some(fav => fav.imdbID === pelicula.imdbID);
    
    if (!existe) {
      favoritos.push(pelicula);
      localStorage.setItem(this.favoritosKey, JSON.stringify(favoritos));
      return true;
    }
    return false;
  }

  // Eliminar película de favoritos
  eliminarFavorito(imdbID: string): boolean {
    const favoritos = this.obtenerFavoritos();
    const nuevosFavoritos = favoritos.filter(fav => fav.imdbID !== imdbID);
    
    if (nuevosFavoritos.length !== favoritos.length) {
      localStorage.setItem(this.favoritosKey, JSON.stringify(nuevosFavoritos));
      return true;
    }
    return false;
  }

  // Verificar si una película está en favoritos
  esFavorito(imdbID: string): boolean {
    const favoritos = this.obtenerFavoritos();
    return favoritos.some(fav => fav.imdbID === imdbID);
  }

  // Alternar favorito (agregar/quitar)
  alternarFavorito(pelicula: IPelicula): boolean {
    if (this.esFavorito(pelicula.imdbID)) {
      return this.eliminarFavorito(pelicula.imdbID);
    } else {
      return this.agregarFavorito(pelicula);
    }
  }
}