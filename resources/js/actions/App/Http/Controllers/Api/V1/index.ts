import AuthController from './AuthController'
import CustomerController from './CustomerController'
import ItemController from './ItemController'
const V1 = {
    AuthController: Object.assign(AuthController, AuthController),
CustomerController: Object.assign(CustomerController, CustomerController),
ItemController: Object.assign(ItemController, ItemController),
}

export default V1