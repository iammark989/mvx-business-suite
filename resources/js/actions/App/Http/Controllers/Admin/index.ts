import UserController from './UserController'
import UomController from './UomController'
import CategoryController from './CategoryController'
import SupplierController from './SupplierController'
import WarehouseController from './WarehouseController'
import BrandController from './BrandController'
import PriceTypeController from './PriceTypeController'
import TaxConfigurationController from './TaxConfigurationController'
import ItemController from './ItemController'
import InventoryStockController from './InventoryStockController'
import OpeningInventoryController from './OpeningInventoryController'
import PhysicalInventoryCountController from './PhysicalInventoryCountController'
import PurchaseOrderController from './PurchaseOrderController'
import GoodsReceiptController from './GoodsReceiptController'
import CustomerController from './CustomerController'
import SalesController from './SalesController'
import UnservedItemController from './UnservedItemController'
const Admin = {
    UserController: Object.assign(UserController, UserController),
UomController: Object.assign(UomController, UomController),
CategoryController: Object.assign(CategoryController, CategoryController),
SupplierController: Object.assign(SupplierController, SupplierController),
WarehouseController: Object.assign(WarehouseController, WarehouseController),
BrandController: Object.assign(BrandController, BrandController),
PriceTypeController: Object.assign(PriceTypeController, PriceTypeController),
TaxConfigurationController: Object.assign(TaxConfigurationController, TaxConfigurationController),
ItemController: Object.assign(ItemController, ItemController),
InventoryStockController: Object.assign(InventoryStockController, InventoryStockController),
OpeningInventoryController: Object.assign(OpeningInventoryController, OpeningInventoryController),
PhysicalInventoryCountController: Object.assign(PhysicalInventoryCountController, PhysicalInventoryCountController),
PurchaseOrderController: Object.assign(PurchaseOrderController, PurchaseOrderController),
GoodsReceiptController: Object.assign(GoodsReceiptController, GoodsReceiptController),
CustomerController: Object.assign(CustomerController, CustomerController),
SalesController: Object.assign(SalesController, SalesController),
UnservedItemController: Object.assign(UnservedItemController, UnservedItemController),
}

export default Admin