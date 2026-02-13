"""
KARY API Backend Tests
Tests for the KARY Algerian Sewing Atelier e-commerce API
Backend: Java Spring Boot + PostgreSQL + JPA
"""
import pytest
import requests
import os

BASE_URL = os.environ.get('REACT_APP_BACKEND_URL', '').rstrip('/')

class TestHealthAndRoot:
    """Health check and root endpoint tests"""
    
    def test_health_endpoint(self):
        """Test GET /api/health returns healthy status"""
        response = requests.get(f"{BASE_URL}/api/health")
        assert response.status_code == 200
        data = response.json()
        assert data["status"] == "healthy"
        assert data["service"] == "kary-backend"
    
    def test_root_api_endpoint(self):
        """Test GET /api returns API info"""
        response = requests.get(f"{BASE_URL}/api")
        assert response.status_code == 200
        data = response.json()
        assert "message" in data
        assert "KARY" in data["message"]
        assert data["status"] == "running"


class TestSeedDatabase:
    """Database seeding tests"""
    
    def test_seed_database(self):
        """Test POST /api/seed seeds the database"""
        response = requests.post(f"{BASE_URL}/api/seed")
        assert response.status_code == 200
        data = response.json()
        assert data["status"] == "success"
        assert "initialisée" in data["message"].lower() or "success" in data["message"].lower()


class TestProductsAPI:
    """Products CRUD tests"""
    
    def test_get_all_products(self):
        """Test GET /api/products returns product list"""
        response = requests.get(f"{BASE_URL}/api/products")
        assert response.status_code == 200
        data = response.json()
        assert isinstance(data, list)
        assert len(data) >= 1, "Database should have seeded products"
        
        # Verify product structure
        product = data[0]
        assert "product_id" in product
        assert "name" in product
        assert "price" in product
        assert "category_id" in product
        assert "images" in product
        assert "colors" in product
        assert "sizes_available" in product
    
    def test_get_products_by_category(self):
        """Test GET /api/products?category=cat_traditionnel filters correctly"""
        response = requests.get(f"{BASE_URL}/api/products?category=cat_traditionnel")
        assert response.status_code == 200
        data = response.json()
        assert isinstance(data, list)
        for product in data:
            assert product["category_id"] == "cat_traditionnel"
    
    def test_get_featured_products(self):
        """Test GET /api/products?featured=true filters correctly"""
        response = requests.get(f"{BASE_URL}/api/products?featured=true")
        assert response.status_code == 200
        data = response.json()
        assert isinstance(data, list)
        for product in data:
            assert product["featured"] == True
    
    def test_get_single_product(self):
        """Test GET /api/products/{id} returns single product"""
        # First get product list to get a valid ID
        products_response = requests.get(f"{BASE_URL}/api/products")
        products = products_response.json()
        product_id = products[0]["product_id"]
        
        response = requests.get(f"{BASE_URL}/api/products/{product_id}")
        assert response.status_code == 200
        data = response.json()
        assert data["product_id"] == product_id
        assert "name" in data
        assert "price" in data
    
    def test_get_nonexistent_product(self):
        """Test GET /api/products/{invalid_id} returns 404"""
        response = requests.get(f"{BASE_URL}/api/products/nonexistent_id")
        assert response.status_code == 404


class TestCategoriesAPI:
    """Categories endpoint tests"""
    
    def test_get_all_categories(self):
        """Test GET /api/categories returns category list"""
        response = requests.get(f"{BASE_URL}/api/categories")
        assert response.status_code == 200
        data = response.json()
        assert isinstance(data, list)
        assert len(data) >= 3, "Should have 3 seeded categories"
        
        # Verify category structure
        category = data[0]
        assert "category_id" in category
        assert "name" in category
        assert "description" in category
        assert "image" in category
    
    def test_categories_have_expected_names(self):
        """Test categories contain expected category names"""
        response = requests.get(f"{BASE_URL}/api/categories")
        data = response.json()
        category_names = [c["name"] for c in data]
        
        assert "Traditionnel" in category_names
        assert "Moderne" in category_names
        assert "Sur Mesure" in category_names


class TestSizesAPI:
    """Sizes endpoint tests"""
    
    def test_get_all_sizes(self):
        """Test GET /api/sizes returns size list"""
        response = requests.get(f"{BASE_URL}/api/sizes")
        assert response.status_code == 200
        data = response.json()
        assert isinstance(data, list)
        assert len(data) >= 6, "Should have 6 seeded sizes"
        
        # Verify size structure
        size = data[0]
        assert "size_id" in size
        assert "name" in size
        assert "description" in size
    
    def test_sizes_have_expected_names(self):
        """Test sizes contain expected size names"""
        response = requests.get(f"{BASE_URL}/api/sizes")
        data = response.json()
        size_names = [s["name"] for s in data]
        
        expected_sizes = ["XS", "S", "M", "L", "XL", "XXL"]
        for expected in expected_sizes:
            assert expected in size_names


class TestLoyaltyAPI:
    """Loyalty system tests"""
    
    def test_get_loyalty_tiers(self):
        """Test GET /api/loyalty/tiers returns tier list"""
        response = requests.get(f"{BASE_URL}/api/loyalty/tiers")
        assert response.status_code == 200
        data = response.json()
        assert isinstance(data, list)
        assert len(data) >= 4, "Should have 4 loyalty tiers"
        
        # Verify tier structure
        tier_names = [t["name"] for t in data]
        assert "bronze" in tier_names
        assert "silver" in tier_names
        assert "gold" in tier_names
        assert "platinum" in tier_names
    
    def test_loyalty_tier_multipliers(self):
        """Test loyalty tiers have correct multipliers"""
        response = requests.get(f"{BASE_URL}/api/loyalty/tiers")
        data = response.json()
        
        tiers_by_name = {t["name"]: t for t in data}
        
        assert tiers_by_name["bronze"]["multiplier"] == 1.0
        assert tiers_by_name["silver"]["multiplier"] == 1.5
        assert tiers_by_name["gold"]["multiplier"] == 2.0
        assert tiers_by_name["platinum"]["multiplier"] == 3.0


class TestContactAPI:
    """Contact form submission tests"""
    
    def test_create_contact_message(self):
        """Test POST /api/contact creates a contact message"""
        payload = {
            "name": "TEST_Contact User",
            "email": "testcontact@example.com",
            "phone": "0555123456",
            "subject": "Test Subject",
            "message": "This is a test contact message"
        }
        
        response = requests.post(f"{BASE_URL}/api/contact", json=payload)
        assert response.status_code == 200
        data = response.json()
        
        assert "message_id" in data
        assert data["name"] == payload["name"]
        assert data["email"] == payload["email"]
        assert data["phone"] == payload["phone"]
        assert data["subject"] == payload["subject"]
        assert data["message"] == payload["message"]
        assert data["is_read"] == False


class TestRetoucheAPI:
    """Retouche (alteration service) request tests"""
    
    def test_create_retouche_request(self):
        """Test POST /api/retouche creates a retouche request"""
        payload = {
            "name": "TEST_Retouche User",
            "email": "testretouche@example.com",
            "phone": "0555987654",
            "serviceType": "retouche",
            "description": "Test retouche description",
            "urgency": "normale",
            "images": []
        }
        
        response = requests.post(f"{BASE_URL}/api/retouche", json=payload)
        assert response.status_code == 200
        data = response.json()
        
        assert "request_id" in data
        assert data["name"] == payload["name"]
        assert data["email"] == payload["email"]
        assert data["phone"] == payload["phone"]
        assert data["service_type"] == payload["serviceType"]
        assert data["description"] == payload["description"]
        assert data["status"] == "nouveau"


class TestAuthAPI:
    """Authentication API tests (MOCKED)"""
    
    def test_mock_login(self):
        """Test POST /api/auth/mock-login creates mock session"""
        payload = {
            "email": "test@kary.dz",
            "name": "Test User"
        }
        
        response = requests.post(f"{BASE_URL}/api/auth/mock-login", json=payload)
        assert response.status_code == 200
        data = response.json()
        
        assert "user_id" in data
        assert data["email"] == "test@kary.dz"
        assert data["mock"] == True
        assert "role" in data
    
    def test_get_me_unauthenticated(self):
        """Test GET /api/auth/me returns 401 without session"""
        response = requests.get(f"{BASE_URL}/api/auth/me")
        assert response.status_code == 401
        data = response.json()
        assert "detail" in data
    
    def test_login_url_endpoint(self):
        """Test GET /api/auth/login returns auth URL"""
        response = requests.get(f"{BASE_URL}/api/auth/login")
        assert response.status_code == 200
        data = response.json()
        
        assert "auth_url" in data
        assert data["mock"] == True


class TestPaymentAPI:
    """Payment processing tests (MOCKED)"""
    
    def test_payment_requires_auth(self):
        """Test POST /api/payments/process requires authentication"""
        response = requests.post(
            f"{BASE_URL}/api/payments/process",
            params={"order_id": "test_order", "method": "CIB"}
        )
        # Should return 401 or 400 since we're not authenticated
        assert response.status_code in [400, 401]


# Run tests if executed directly
if __name__ == "__main__":
    pytest.main([__file__, "-v", "--tb=short"])
