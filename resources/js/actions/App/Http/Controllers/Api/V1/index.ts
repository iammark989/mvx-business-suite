import AuthController from './AuthController'
import CustomerController from './CustomerController'
import ItemController from './ItemController'
import InventoryController from './InventoryController'
const V1 = {
    AuthController: Object.assign(AuthController, AuthController),
CustomerController: Object.assign(CustomerController, CustomerController),
ItemController: Object.assign(ItemController, ItemController),
InventoryController: Object.assign(InventoryController, InventoryController),
}

export default V1