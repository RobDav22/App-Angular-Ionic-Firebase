import { Component, Input, OnInit, inject } from '@angular/core';
import { FormControl, FormGroup, Validators } from '@angular/forms';
import { Playlist } from 'src/app/models/playlist.model';
import { User } from 'src/app/models/user.model';
import { FirebaseService } from 'src/app/services/firebase.service';
import { UtilsService } from 'src/app/services/utils.service';


@Component({
  selector: 'app-app-update-product',
  templateUrl: './app-update-product.component.html',
  styleUrls: ['./app-update-product.component.scss'],
})
export class AppUpdateProductComponent  implements OnInit {

  @Input() playlist: Playlist;

  form = new FormGroup({
    id: new FormControl(''),
    name: new FormControl('', [Validators.required, Validators.minLength(4)]),
    /*image: new FormControl('', [Validators.required]),
    price: new FormControl('', [Validators.required, Validators.min(0)]),
    soldUnits: new FormControl('', [Validators.required, Validators.min(0)]),*/
  })

  firebaseSvc = inject(FirebaseService);
  utilsSvc = inject(UtilsService)

  user = {} as User;  

  ngOnInit() {
    this.user = this.utilsSvc.getFromLocalStorage('user');
    if(this.playlist) this.form.setValue(this.playlist);
  }

  
  submit() {
    if (this.form.valid){
      if (this.playlist) this.updateProduct;
      else this.createProduct()
    }
  }
  
  async createProduct() {


      let path = `users/${this.user.uid}/playlists`

      const loading = await this.utilsSvc.loading();
      await loading.present();

      delete this.form.value.id

      this.firebaseSvc.addDocument(path, this.form.value).then(async res => {

        this.utilsSvc.dismissModal({ success: true})

        this.utilsSvc.presentToast({
          message: 'Playlist creada exitosamente',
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

  async updateProduct() {

      let path = `users/${this.user.uid}/playlists/${ this.playlist.id }`

      const loading = await this.utilsSvc.loading();
      await loading.present();

      delete this.form.value.id

      this.firebaseSvc.updateDocument(path, this.form.value).then(async res => {

        this.utilsSvc.dismissModal({ success: true})

        this.utilsSvc.presentToast({
          message: 'Playlist editada exitosamente',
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
