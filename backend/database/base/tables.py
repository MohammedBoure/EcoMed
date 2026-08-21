"""
database/base/tables.py
-----------------------
تعريفات جداول SQL وهياكل البيانات لمنظومة إدارة وحرق النفايات الطبية والصيدلانية.
مقسمة بشكل موديولار مستقل لسهولة التعديل والتطوير والإضافة المستمرة دون حدوث أي تعارض.
"""

# ==============================================================================
# 1. الجداول المرجعية والبيانات الوصفية الأساسية (Metadata & Reference Tables)
# ==============================================================================
REFERENCE_TABLE_QUERIES = [
    """
    CREATE TABLE IF NOT EXISTS AppMetadata (
        meta_key VARCHAR(100) PRIMARY KEY,
        meta_value LONGTEXT NOT NULL,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
    """,

    """
    CREATE TABLE IF NOT EXISTS WasteTypes (
        id INT PRIMARY KEY AUTO_INCREMENT,
        code VARCHAR(50) UNIQUE NOT NULL,
        name_ar VARCHAR(150) NOT NULL,
        name_fr VARCHAR(150) NOT NULL,
        name_en VARCHAR(150),
        hazard_level ENUM('LOW', 'MEDIUM', 'HIGH', 'EXTREME') NOT NULL DEFAULT 'MEDIUM',
        base_rate_per_kg DECIMAL(10, 2) NOT NULL DEFAULT 150.00,
        requires_special_handling BOOLEAN DEFAULT FALSE,
        un_code VARCHAR(20) DEFAULT 'UN 3291',
        recommended_container VARCHAR(100) DEFAULT 'Boîte Jaune Rigide DASRI',
        description TEXT,
        is_active BOOLEAN DEFAULT TRUE,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
    """,

    """
    CREATE TABLE IF NOT EXISTS PricingPlans (
        id INT PRIMARY KEY AUTO_INCREMENT,
        code VARCHAR(50) UNIQUE NOT NULL,
        name_ar VARCHAR(100) NOT NULL,
        name_fr VARCHAR(100) NOT NULL,
        billing_frequency ENUM('PER_PICKUP', 'MONTHLY', 'ANNUAL', 'TIERED') NOT NULL DEFAULT 'PER_PICKUP',
        min_monthly_fee DECIMAL(10, 2) DEFAULT 0.00,
        included_kg_per_month DECIMAL(10, 2) DEFAULT 0.00,
        extra_kg_rate DECIMAL(10, 2) DEFAULT 150.00,
        description TEXT,
        is_active BOOLEAN DEFAULT TRUE,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
    """,

    """
    CREATE TABLE IF NOT EXISTS Vehicles (
        id INT PRIMARY KEY AUTO_INCREMENT,
        plate_number VARCHAR(50) UNIQUE NOT NULL,
        make_model VARCHAR(100) NOT NULL,
        capacity_kg DECIMAL(10, 2) NOT NULL DEFAULT 1500.00,
        permit_number VARCHAR(100),
        is_refrigerated BOOLEAN DEFAULT FALSE,
        status ENUM('AVAILABLE', 'ON_ROUTE', 'MAINTENANCE', 'INACTIVE') NOT NULL DEFAULT 'AVAILABLE',
        current_gps_lat DECIMAL(10, 8),
        current_gps_lng DECIMAL(11, 8),
        notes TEXT,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
    """
]

# ==============================================================================
# 2. جداول المستخدمين، الجلسات، والأمان (Users, Auth & Audit Logs)
# ==============================================================================
USER_AUTH_TABLE_QUERIES = [
    """
    CREATE TABLE IF NOT EXISTS Users (
        id INT PRIMARY KEY AUTO_INCREMENT,
        username VARCHAR(50) UNIQUE NOT NULL,
        email VARCHAR(100) UNIQUE,
        password_hash VARCHAR(255) NOT NULL,
        full_name VARCHAR(100) NOT NULL,
        phone VARCHAR(30),
        role ENUM('Admin', 'PlantManager', 'Driver', 'ClientUser', 'Inspector') NOT NULL DEFAULT 'ClientUser',
        client_id INT DEFAULT NULL,
        is_active BOOLEAN DEFAULT TRUE,
        permissions JSON DEFAULT NULL,
        last_login TIMESTAMP NULL DEFAULT NULL,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
    """,

    """
    CREATE TABLE IF NOT EXISTS UserSessions (
        id INT PRIMARY KEY AUTO_INCREMENT,
        user_id INT NOT NULL,
        refresh_token_hash VARCHAR(255) NOT NULL,
        device_info VARCHAR(255),
        ip_address VARCHAR(50),
        expires_at TIMESTAMP NOT NULL,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (user_id) REFERENCES Users(id) ON DELETE CASCADE
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
    """,

    """
    CREATE TABLE IF NOT EXISTS AuditLogs (
        id INT PRIMARY KEY AUTO_INCREMENT,
        user_id INT DEFAULT NULL,
        action VARCHAR(100) NOT NULL,
        resource_type VARCHAR(50) NOT NULL,
        resource_id INT DEFAULT NULL,
        details JSON DEFAULT NULL,
        ip_address VARCHAR(50),
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (user_id) REFERENCES Users(id) ON DELETE SET NULL
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
    """
]

# ==============================================================================
# 3. جداول المنشآت الصحية والعملاء (Clients & Healthcare Facilities)
# ==============================================================================
CLIENT_FACILITIES_TABLE_QUERIES = [
    """
    CREATE TABLE IF NOT EXISTS Clients (
        id INT PRIMARY KEY AUTO_INCREMENT,
        client_code VARCHAR(50) UNIQUE NOT NULL,
        facility_name VARCHAR(200) NOT NULL,
        facility_type ENUM(
            'HOSPITAL',
            'CLINIC',
            'LABORATORY',
            'PHARMACY',
            'DENTAL_OFFICE',
            'VETERINARY',
            'BLOOD_BANK',
            'HEALTH_CENTER',
            'OTHER'
        ) NOT NULL DEFAULT 'CLINIC',
        director_name VARCHAR(100),
        license_number VARCHAR(100),
        phone VARCHAR(50) NOT NULL,
        email VARCHAR(100),
        address TEXT NOT NULL,
        city VARCHAR(100) NOT NULL DEFAULT 'Jijel',
        state_wilaya VARCHAR(100) NOT NULL DEFAULT 'Jijel',
        postal_code VARCHAR(20),
        gps_lat DECIMAL(10, 8),
        gps_lng DECIMAL(11, 8),
        tax_id_nif VARCHAR(50),
        commercial_reg_rc VARCHAR(50),
        article_imposition_ai VARCHAR(50),
        account_balance DECIMAL(12, 2) NOT NULL DEFAULT 0.00,
        is_active BOOLEAN DEFAULT TRUE,
        notes TEXT,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
    """,

    """
    CREATE TABLE IF NOT EXISTS ClientContacts (
        id INT PRIMARY KEY AUTO_INCREMENT,
        client_id INT NOT NULL,
        contact_name VARCHAR(100) NOT NULL,
        position VARCHAR(100),
        phone VARCHAR(50) NOT NULL,
        email VARCHAR(100),
        is_primary BOOLEAN DEFAULT FALSE,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (client_id) REFERENCES Clients(id) ON DELETE CASCADE
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
    """
]

# ==============================================================================
# 4. جداول الاتفاقيات والعقود السنوية (Annual Conventions & Contracts)
# ==============================================================================
CONVENTIONS_CONTRACTS_TABLE_QUERIES = [
    """
    CREATE TABLE IF NOT EXISTS Conventions (
        id INT PRIMARY KEY AUTO_INCREMENT,
        convention_number VARCHAR(50) UNIQUE NOT NULL,
        client_id INT NOT NULL,
        start_date DATE NOT NULL,
        end_date DATE NOT NULL,
        status ENUM(
            'DRAFT',
            'PENDING_APPROVAL',
            'ACTIVE',
            'EXPIRING_SOON',
            'EXPIRED',
            'TERMINATED'
        ) NOT NULL DEFAULT 'ACTIVE',
        pricing_plan_id INT DEFAULT NULL,
        fixed_annual_fee DECIMAL(10, 2) DEFAULT 0.00,
        default_rate_per_kg DECIMAL(10, 2) DEFAULT 150.00,
        terms_and_conditions TEXT,
        auto_renew BOOLEAN DEFAULT TRUE,
        renewal_alert_sent BOOLEAN DEFAULT FALSE,
        signed_document_url VARCHAR(255),
        created_by_user_id INT DEFAULT NULL,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
        FOREIGN KEY (client_id) REFERENCES Clients(id) ON DELETE CASCADE,
        FOREIGN KEY (pricing_plan_id) REFERENCES PricingPlans(id) ON DELETE SET NULL,
        FOREIGN KEY (created_by_user_id) REFERENCES Users(id) ON DELETE SET NULL
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
    """,

    """
    CREATE TABLE IF NOT EXISTS ConventionPricingRules (
        id INT PRIMARY KEY AUTO_INCREMENT,
        convention_id INT NOT NULL,
        waste_type_id INT NOT NULL,
        custom_rate_per_kg DECIMAL(10, 2) NOT NULL,
        notes VARCHAR(255),
        FOREIGN KEY (convention_id) REFERENCES Conventions(id) ON DELETE CASCADE,
        FOREIGN KEY (waste_type_id) REFERENCES WasteTypes(id) ON DELETE CASCADE
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
    """
]

# ==============================================================================
# 5. جداول طلبات الجمع واللوجستيات (Pickup Requests & Route Dispatch)
# ==============================================================================
PICKUP_LOGISTICS_TABLE_QUERIES = [
    """
    CREATE TABLE IF NOT EXISTS PickupRequests (
        id INT PRIMARY KEY AUTO_INCREMENT,
        request_number VARCHAR(50) UNIQUE NOT NULL,
        client_id INT NOT NULL,
        convention_id INT DEFAULT NULL,
        status ENUM(
            'REQUESTED',
            'APPROVED',
            'SCHEDULED',
            'TRUCK_DISPATCHED',
            'COLLECTED',
            'RECEIVED_AT_FACILITY',
            'TREATED_INCINERATED',
            'CANCELLED'
        ) NOT NULL DEFAULT 'REQUESTED',
        urgency ENUM('NORMAL', 'URGENT', 'CRITICAL') NOT NULL DEFAULT 'NORMAL',
        scheduled_date DATE,
        time_slot VARCHAR(50) DEFAULT 'Morning (08:00 - 12:00)',
        waste_types_summary VARCHAR(255),
        estimated_containers_count INT DEFAULT 1,
        estimated_weight_kg DECIMAL(10, 2) DEFAULT 10.00,
        actual_weight_kg DECIMAL(10, 2) DEFAULT NULL,
        assigned_driver_id INT DEFAULT NULL,
        assigned_vehicle_id INT DEFAULT NULL,
        client_notes TEXT,
        internal_notes TEXT,
        created_by_user_id INT DEFAULT NULL,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
        FOREIGN KEY (client_id) REFERENCES Clients(id) ON DELETE CASCADE,
        FOREIGN KEY (convention_id) REFERENCES Conventions(id) ON DELETE SET NULL,
        FOREIGN KEY (assigned_driver_id) REFERENCES Users(id) ON DELETE SET NULL,
        FOREIGN KEY (assigned_vehicle_id) REFERENCES Vehicles(id) ON DELETE SET NULL,
        FOREIGN KEY (created_by_user_id) REFERENCES Users(id) ON DELETE SET NULL
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
    """,

    """
    CREATE TABLE IF NOT EXISTS PickupRoutes (
        id INT PRIMARY KEY AUTO_INCREMENT,
        route_code VARCHAR(50) UNIQUE NOT NULL,
        route_date DATE NOT NULL,
        driver_id INT NOT NULL,
        vehicle_id INT NOT NULL,
        zone_region VARCHAR(100) DEFAULT 'Jijel Center & Taher',
        status ENUM('PLANNED', 'IN_PROGRESS', 'COMPLETED', 'CANCELLED') NOT NULL DEFAULT 'PLANNED',
        total_stops INT DEFAULT 0,
        total_weight_collected_kg DECIMAL(10, 2) DEFAULT 0.00,
        start_time TIMESTAMP NULL DEFAULT NULL,
        end_time TIMESTAMP NULL DEFAULT NULL,
        notes TEXT,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (driver_id) REFERENCES Users(id) ON DELETE RESTRICT,
        FOREIGN KEY (vehicle_id) REFERENCES Vehicles(id) ON DELETE RESTRICT
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
    """,

    """
    CREATE TABLE IF NOT EXISTS PickupRouteStops (
        id INT PRIMARY KEY AUTO_INCREMENT,
        route_id INT NOT NULL,
        pickup_request_id INT NOT NULL,
        stop_order INT NOT NULL DEFAULT 1,
        status ENUM('PENDING', 'ARRIVED', 'COMPLETED', 'SKIPPED') NOT NULL DEFAULT 'PENDING',
        arrival_time TIMESTAMP NULL DEFAULT NULL,
        completion_time TIMESTAMP NULL DEFAULT NULL,
        notes TEXT,
        FOREIGN KEY (route_id) REFERENCES PickupRoutes(id) ON DELETE CASCADE,
        FOREIGN KEY (pickup_request_id) REFERENCES PickupRequests(id) ON DELETE CASCADE
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
    """
]

# ==============================================================================
# 6. جداول استمارة التتبع الرقمية (Bordereau de Suivi des Déchets - BSD)
# ==============================================================================
MANIFESTS_BSD_TABLE_QUERIES = [
    """
    CREATE TABLE IF NOT EXISTS BordereauxSuivi (
        id INT PRIMARY KEY AUTO_INCREMENT,
        bsd_number VARCHAR(50) UNIQUE NOT NULL,
        pickup_request_id INT NOT NULL,
        client_id INT NOT NULL,
        waste_type_id INT NOT NULL,
        driver_id INT NOT NULL,
        vehicle_id INT NOT NULL,
        pickup_datetime TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
        certified_weight_kg DECIMAL(10, 2) NOT NULL,
        containers_count INT NOT NULL DEFAULT 1,
        packaging_type ENUM(
            'YELLOW_BOX',
            'SPECIAL_BAG',
            'RIGID_CONTAINER',
            'DRUM',
            'SAFETY_BOX_SHARPS',
            'OTHER'
        ) NOT NULL DEFAULT 'YELLOW_BOX',
        client_supervisor_name VARCHAR(100) NOT NULL,
        client_signature_data LONGTEXT,
        driver_signature_data LONGTEXT,
        pickup_gps_lat DECIMAL(10, 8),
        pickup_gps_lng DECIMAL(11, 8),
        status ENUM(
            'EMITTED',
            'TRANSPORTED',
            'DELIVERED_AT_PLANT',
            'INCINERATED'
        ) NOT NULL DEFAULT 'EMITTED',
        receipt_pdf_url VARCHAR(255),
        notes TEXT,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
        FOREIGN KEY (pickup_request_id) REFERENCES PickupRequests(id) ON DELETE CASCADE,
        FOREIGN KEY (client_id) REFERENCES Clients(id) ON DELETE CASCADE,
        FOREIGN KEY (waste_type_id) REFERENCES WasteTypes(id) ON DELETE RESTRICT,
        FOREIGN KEY (driver_id) REFERENCES Users(id) ON DELETE RESTRICT,
        FOREIGN KEY (vehicle_id) REFERENCES Vehicles(id) ON DELETE RESTRICT
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
    """
]

# ==============================================================================
# 7. جداول المعالجة والحرق ودرجات حرارة الفرن (Incineration & High-Temp Treatment)
# ==============================================================================
TREATMENT_INCINERATION_TABLE_QUERIES = [
    """
    CREATE TABLE IF NOT EXISTS TreatmentBatches (
        id INT PRIMARY KEY AUTO_INCREMENT,
        batch_number VARCHAR(50) UNIQUE NOT NULL,
        operator_id INT NOT NULL,
        incinerator_unit VARCHAR(100) NOT NULL DEFAULT 'Pyrotec Dual-Chamber (+1200°C)',
        start_time TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
        end_time TIMESTAMP NULL DEFAULT NULL,
        primary_chamber_avg_temp DECIMAL(6, 1) DEFAULT 850.0,
        secondary_chamber_avg_temp DECIMAL(6, 1) DEFAULT 1220.0,
        total_waste_weight_kg DECIMAL(10, 2) NOT NULL,
        bottom_ash_weight_kg DECIMAL(10, 2) DEFAULT 0.00,
        fuel_consumed_liters DECIMAL(8, 2) DEFAULT 0.00,
        filter_status VARCHAR(100) DEFAULT 'Normal (99.8% filtration efficiency)',
        status ENUM('IN_PROGRESS', 'COOLING', 'COMPLETED', 'ABORTED') NOT NULL DEFAULT 'IN_PROGRESS',
        compliance_notes TEXT,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (operator_id) REFERENCES Users(id) ON DELETE RESTRICT
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
    """,

    """
    CREATE TABLE IF NOT EXISTS BatchManifestLinks (
        batch_id INT NOT NULL,
        bsd_id INT NOT NULL,
        processed_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        PRIMARY KEY (batch_id, bsd_id),
        FOREIGN KEY (batch_id) REFERENCES TreatmentBatches(id) ON DELETE CASCADE,
        FOREIGN KEY (bsd_id) REFERENCES BordereauxSuivi(id) ON DELETE CASCADE
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
    """,

    """
    CREATE TABLE IF NOT EXISTS ChamberTemperatureLogs (
        id INT PRIMARY KEY AUTO_INCREMENT,
        batch_id INT NOT NULL,
        log_time TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
        primary_temp_celsius DECIMAL(6, 1) NOT NULL,
        secondary_temp_celsius DECIMAL(6, 1) NOT NULL,
        oxygen_level_percent DECIMAL(4, 1) DEFAULT 6.5,
        smoke_pressure_kpa DECIMAL(5, 2) DEFAULT 1.20,
        FOREIGN KEY (batch_id) REFERENCES TreatmentBatches(id) ON DELETE CASCADE
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
    """
]

# ==============================================================================
# 8. جداول شهادات الإتلاف والتحقق المشفر (Certificates of Destruction & QR Tokens)
# ==============================================================================
CERTIFICATES_TABLE_QUERIES = [
    """
    CREATE TABLE IF NOT EXISTS DestructionCertificates (
        id INT PRIMARY KEY AUTO_INCREMENT,
        certificate_number VARCHAR(50) UNIQUE NOT NULL,
        client_id INT NOT NULL,
        treatment_batch_id INT NOT NULL,
        bsd_id INT NOT NULL,
        issue_date DATE NOT NULL,
        total_weight_kg DECIMAL(10, 2) NOT NULL,
        waste_description VARCHAR(255) NOT NULL,
        verification_token VARCHAR(64) UNIQUE NOT NULL,
        qr_code_payload TEXT NOT NULL,
        inspector_views_count INT DEFAULT 0,
        last_inspected_at TIMESTAMP NULL DEFAULT NULL,
        status ENUM('VALID', 'REVOKED') NOT NULL DEFAULT 'VALID',
        pdf_file_url VARCHAR(255),
        issued_by_user_id INT DEFAULT NULL,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (client_id) REFERENCES Clients(id) ON DELETE CASCADE,
        FOREIGN KEY (treatment_batch_id) REFERENCES TreatmentBatches(id) ON DELETE RESTRICT,
        FOREIGN KEY (bsd_id) REFERENCES BordereauxSuivi(id) ON DELETE RESTRICT,
        FOREIGN KEY (issued_by_user_id) REFERENCES Users(id) ON DELETE SET NULL
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
    """
]

# ==============================================================================
# 9. جداول الفوترة، الحسابات والمدفوعات (Invoicing, Payments & Client Ledgers)
# ==============================================================================
FINANCE_INVOICING_TABLE_QUERIES = [
    """
    CREATE TABLE IF NOT EXISTS Invoices (
        id INT PRIMARY KEY AUTO_INCREMENT,
        invoice_number VARCHAR(50) UNIQUE NOT NULL,
        client_id INT NOT NULL,
        convention_id INT DEFAULT NULL,
        issue_date DATE NOT NULL,
        due_date DATE NOT NULL,
        billing_period_start DATE,
        billing_period_end DATE,
        subtotal_ht DECIMAL(12, 2) NOT NULL DEFAULT 0.00,
        tax_tva_rate DECIMAL(5, 2) NOT NULL DEFAULT 19.00,
        tax_tva_amount DECIMAL(12, 2) NOT NULL DEFAULT 0.00,
        total_ttc DECIMAL(12, 2) NOT NULL DEFAULT 0.00,
        paid_amount DECIMAL(12, 2) NOT NULL DEFAULT 0.00,
        balance_due DECIMAL(12, 2) NOT NULL DEFAULT 0.00,
        status ENUM(
            'DRAFT',
            'SENT',
            'PARTIALLY_PAID',
            'PAID',
            'OVERDUE',
            'CANCELLED'
        ) NOT NULL DEFAULT 'SENT',
        notes TEXT,
        pdf_url VARCHAR(255),
        created_by_user_id INT DEFAULT NULL,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
        FOREIGN KEY (client_id) REFERENCES Clients(id) ON DELETE CASCADE,
        FOREIGN KEY (convention_id) REFERENCES Conventions(id) ON DELETE SET NULL,
        FOREIGN KEY (created_by_user_id) REFERENCES Users(id) ON DELETE SET NULL
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
    """,

    """
    CREATE TABLE IF NOT EXISTS InvoiceItems (
        id INT PRIMARY KEY AUTO_INCREMENT,
        invoice_id INT NOT NULL,
        bsd_id INT DEFAULT NULL,
        waste_type_id INT DEFAULT NULL,
        description VARCHAR(255) NOT NULL,
        quantity_kg DECIMAL(10, 2) NOT NULL DEFAULT 1.00,
        unit_price_ht DECIMAL(10, 2) NOT NULL,
        total_ht DECIMAL(12, 2) NOT NULL,
        FOREIGN KEY (invoice_id) REFERENCES Invoices(id) ON DELETE CASCADE,
        FOREIGN KEY (bsd_id) REFERENCES BordereauxSuivi(id) ON DELETE SET NULL,
        FOREIGN KEY (waste_type_id) REFERENCES WasteTypes(id) ON DELETE SET NULL
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
    """,

    """
    CREATE TABLE IF NOT EXISTS Payments (
        id INT PRIMARY KEY AUTO_INCREMENT,
        payment_number VARCHAR(50) UNIQUE NOT NULL,
        client_id INT NOT NULL,
        invoice_id INT DEFAULT NULL,
        payment_date DATE NOT NULL,
        amount DECIMAL(12, 2) NOT NULL,
        payment_method ENUM(
            'BANK_TRANSFER',
            'CHECK',
            'CASH',
            'POSTAL_RIP',
            'OTHER'
        ) NOT NULL DEFAULT 'BANK_TRANSFER',
        transaction_reference VARCHAR(100),
        receipt_number VARCHAR(100),
        notes TEXT,
        recorded_by_user_id INT DEFAULT NULL,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (client_id) REFERENCES Clients(id) ON DELETE CASCADE,
        FOREIGN KEY (invoice_id) REFERENCES Invoices(id) ON DELETE SET NULL,
        FOREIGN KEY (recorded_by_user_id) REFERENCES Users(id) ON DELETE SET NULL
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
    """,

    """
    CREATE TABLE IF NOT EXISTS ClientLedger (
        id INT PRIMARY KEY AUTO_INCREMENT,
        client_id INT NOT NULL,
        transaction_type ENUM('INVOICE', 'PAYMENT', 'ADJUSTMENT', 'CREDIT_NOTE') NOT NULL,
        reference_id INT DEFAULT NULL,
        reference_number VARCHAR(100) NOT NULL,
        debit DECIMAL(12, 2) NOT NULL DEFAULT 0.00,
        credit DECIMAL(12, 2) NOT NULL DEFAULT 0.00,
        running_balance DECIMAL(12, 2) NOT NULL DEFAULT 0.00,
        transaction_date DATE NOT NULL,
        description VARCHAR(255),
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (client_id) REFERENCES Clients(id) ON DELETE CASCADE
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
    """
]

# ==============================================================================
# 10. جداول الواجهة التعريفية وطلبات التسعيرة (Public Showcase & Online Quotes)
# ==============================================================================
PUBLIC_QUOTES_INQUIRIES_TABLE_QUERIES = [
    """
    CREATE TABLE IF NOT EXISTS PublicQuotes (
        id INT PRIMARY KEY AUTO_INCREMENT,
        quote_number VARCHAR(50) UNIQUE NOT NULL,
        facility_name VARCHAR(200) NOT NULL,
        contact_person VARCHAR(100) NOT NULL,
        phone VARCHAR(50) NOT NULL,
        email VARCHAR(100),
        facility_type VARCHAR(50) NOT NULL DEFAULT 'CLINIC',
        city VARCHAR(100) NOT NULL DEFAULT 'Jijel',
        estimated_monthly_kg DECIMAL(10, 2) NOT NULL DEFAULT 20.00,
        waste_types_selected JSON DEFAULT NULL,
        calculated_monthly_cost DECIMAL(10, 2) DEFAULT 0.00,
        status ENUM('NEW_LEAD', 'CONTACTED', 'CONVERTED', 'CLOSED') NOT NULL DEFAULT 'NEW_LEAD',
        admin_notes TEXT,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
    """,

    """
    CREATE TABLE IF NOT EXISTS PublicInquiries (
        id INT PRIMARY KEY AUTO_INCREMENT,
        sender_name VARCHAR(100) NOT NULL,
        sender_email VARCHAR(100) NOT NULL,
        sender_phone VARCHAR(50),
        subject VARCHAR(200) NOT NULL,
        message TEXT NOT NULL,
        status ENUM('UNREAD', 'REPLIED', 'ARCHIVED') NOT NULL DEFAULT 'UNREAD',
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
    """
]

# ==============================================================================
# 11. البيانات الأولية للبذور (Seed Data Queries)
# ==============================================================================
SEED_DATA_QUERIES = [
    """
    INSERT IGNORE INTO WasteTypes (id, code, name_ar, name_fr, hazard_level, base_rate_per_kg, requires_special_handling, un_code, recommended_container, description) VALUES
    (1, 'DASRI_SHARPS', 'نفايات حادة ومعدية (إبر ومشارط)', 'Déchets Piquants / Coupants / Tranchants', 'HIGH', 160.00, TRUE, 'UN 3291', 'Boîte de Sécurité Rigide Jaune', 'الإبر والمشارط والأدوات الحادة المستخدمة في الفحوصات والعمليات'),
    (2, 'DASRI_INFECTIOUS', 'نفايات معدية وعلاجية (أكياس صفراء)', 'Déchets Mous Infectieux (Sacs Jaunes)', 'HIGH', 140.00, FALSE, 'UN 3291', 'Sacs Jaunes Réglementaires 50L/100L', 'الشاش، الضمادات، القفازات، وأنابيب التحاليل الطبية الملوثة'),
    (3, 'EXPIRED_PHARMA', 'أدوية ومستحضرات منتهية الصلاحية', 'Médicaments et Produits Périmés', 'MEDIUM', 180.00, TRUE, 'UN 3243', 'Conteneurs Rigides avec Scellé', 'الأدوية واللقاحات والمستحضرات الصيدلانية التالفة أو منتهية الصلاحية'),
    (4, 'LAB_CHEMICAL', 'نفايات كيميائية ومخبرية وكواشف', 'Réactifs et Produits Chimiques de Labo', 'EXTREME', 250.00, TRUE, 'UN 2922', 'Fûts et Bidons Spéciaux Homologués', 'المحاليل الكيميائية والكواشف المخبرية المستعملة في التحاليل الطبية'),
    (5, 'ANATOMICAL', 'نفايات تشريحية وأنسجة عضوية', 'Déchets Anatomiques et Pièces d''Organes', 'HIGH', 200.00, TRUE, 'UN 3291', 'Bacs Réfrigérés Étanche', 'الأنسجة والمخلفات البيولوجية والتشريحية من العيادات والمشافي');
    """,

    """
    INSERT IGNORE INTO PricingPlans (id, code, name_ar, name_fr, billing_frequency, min_monthly_fee, included_kg_per_month, extra_kg_rate, description) VALUES
    (1, 'PLAN_PER_KG', 'دفع بحسب الوزن الفعلي (بالكيلوغرام)', 'Paiement au Poids Réel (Tarif Standard)', 'PER_PICKUP', 0.00, 0.00, 150.00, 'حساب التكلفة مباشرة بناءً على الوزن المقاس في الميدان لحظة الاستلام'),
    (2, 'PLAN_CLINIC_MONTHLY', 'اشتراك شهري للعيادات والمخابر', 'Abonnement Mensuel Cliniques & Labos', 'MONTHLY', 12000.00, 80.00, 130.00, 'يشمل 80 كغ شهرياً مع زيارات دورية منتظمة وسعر مخفض للكيلوغرامات الإضافية'),
    (3, 'PLAN_PHARMA_ANNUAL', 'اتفاقية سنوية للصيدليات (إتلاف الأدوية)', 'Convention Annuelle Officines Pharmaceutiques', 'ANNUAL', 35000.00, 150.00, 140.00, 'عقد سنوي رسمي يضمن الامتثال لدفتر الشروط مع شهادات إتلاف معتمدة دورياً'),
    (4, 'PLAN_HOSPITAL_BULK', 'العقد المؤسسي للمستشفيات والمراكز الكبرى', 'Contrat Institutionnel Grands Établissements', 'MONTHLY', 85000.00, 800.00, 110.00, 'جدول جمع يومي مع شاحنة مخصصة ووزن إلكتروني فوري وسعر تفضيلي');
    """,

    """
    INSERT IGNORE INTO Vehicles (id, plate_number, make_model, capacity_kg, permit_number, is_refrigerated, status, notes) VALUES
    (1, '01452-124-18', 'Renault Master Fourgon Isotherme', 1800.00, 'AGR-LOG-18-0045', TRUE, 'AVAILABLE', 'مجهزة بحجرة عازلة معقمة وميزان إلكتروني معاير'),
    (2, '03891-122-18', 'Iveco Daily Benne Fermée Étanchée', 3500.00, 'AGR-LOG-18-0089', FALSE, 'AVAILABLE', 'مخصصة للجمع عالي الحجم من المراكز الاستشفائية الكبرى'),
    (3, '02119-125-18', 'Hyundai H350 Fourgon Spécial DASRI', 1500.00, 'AGR-LOG-18-0112', TRUE, 'AVAILABLE', 'مجهزة بنظام التتبع المباشر GPS ومثالية لوسط المدينة والمخابر');
    """
]
