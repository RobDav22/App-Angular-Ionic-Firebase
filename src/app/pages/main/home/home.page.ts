import { Component, Input, OnInit, inject } from '@angular/core';
import { FormControl, FormGroup, Validators } from '@angular/forms';
import { Playlist } from 'src/app/models/playlist.model';
import { User } from 'src/app/models/user.model';
import { FirebaseService } from 'src/app/services/firebase.service';
import { UtilsService } from 'src/app/services/utils.service';
import { AppUpdateProductComponent } from 'src/app/shared/components/app-update-product/app-update-product.component';

@Component({
  selector: 'app-home',
  templateUrl: './home.page.html',
  styleUrls: ['./home.page.scss'],
})
export class HomePage implements OnInit {


  firebaseSvc = inject(FirebaseService);
  utilsSvc = inject(UtilsService);

  playlists: Playlist[] = [];
  loading: boolean = false;

  ngOnInit() {
  }

  user(): User {
    return this.utilsSvc.getFromLocalStorage('user');
  }

  //========= Cerrar sesion =========
  signOut() {
    this.firebaseSvc.signOut();
  }

  async takeImage(){
    let user = this.user();
    let path = `users/${user.uid}`

    const dataUrl = (await this.utilsSvc.takePicture('Foto de perfil')).dataUrl;

    const loading = await this.utilsSvc.loading();
    await loading.present();
    
    let imagePaht= `${user.uid}/profile`;
    user.image  = await this.firebaseSvc.uploadImage(imagePaht, dataUrl);

    this.firebaseSvc.updateDocument(path, {image: user.image}).then(async res => {
      this.utilsSvc.saveInLocalStorage('user', user);

        this.utilsSvc.presentToast({
          message: 'Imagen actualizada exitosamente',
          duration: 1500,
          color: 'success',
          position: 'middle',
          icon: 'checkmark-circle-outline'
        })
    }).catch(error => {
      console.log(error);

      this.utilsSvc.presentToast({
        message: error.message,
        duration: 2500,
        color: 'primary',
        position: 'middle',
        icon: 'alert-circle-outline'
      })
    }).finally(() => {
      loading.dismiss();
    })
  }

  ionViewWillEnter() {
    this.getProducts();
  }
  
  getProducts() {
    let path = `users/${this.user().uid}/playlists`

    let sub =this.firebaseSvc.getCollectionData(path).subscribe({
      next: (res: any) => {
        console.log(res);
        this.playlists = res;
        sub.unsubscribe
      }
    })
  }

  //========= Agregar o actualizar producto =========
  async addUpdateProduct(playlist?: Playlist){
    let success = this.utilsSvc.presentModal({
      component: AppUpdateProductComponent,
      cssClass: 'add-update-modal',
      componentProps: { playlist }
    })

    if(success) this.getProducts()
  }

  async confirmDeleteProduct(playlist: Playlist) {
    this.utilsSvc.presentAlert({
      header: 'Borrar playlist',
      message: '¿Quieres borrar la playlist?',
      mode: 'ios',
      buttons: [
        {
          text: 'Cancelar',
 
        }, {
          text: 'Borrar',
          handler: () => {
            this.deleteProduct(playlist);
          }
        }
      ]
    });

  }

  async deleteProduct(playlist: Playlist) {

    let path = `users/${this.user().uid}/playlists/${ playlist.id }`

    const loading = await this.utilsSvc.loading();
    await loading.present();

    this.firebaseSvc.deleteDocument(path).then(async res => {

      this.playlists = this.playlists.filter(p => p.id !== playlist.id)

      this.utilsSvc.presentToast({
        message: 'Playlist eliminada exitosamente',
        duration: 1500,
        color: 'success',
        position: 'middle',
        icon: 'checkmark-circle-outline'
      })        

    }).catch(error => {
      console.log(error);

      this.utilsSvc.presentToast({
        message: error.message,
        duration: 2500,
        color: 'primary',
        position: 'middle',
        icon: 'alert-circle-outline'
      })

    }).finally(() => {
      loading.dismiss();
    })
}
}