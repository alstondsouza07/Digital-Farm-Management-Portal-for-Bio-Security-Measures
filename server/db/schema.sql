CREATE DATABASE IF NOT EXISTS farmsecure;
USE farmsecure;

DROP TABLE IF EXISTS ai_insights;
DROP TABLE IF EXISTS user_settings;
DROP TABLE IF EXISTS sanitation_records;
DROP TABLE IF EXISTS visitor_log;
DROP TABLE IF EXISTS antimicrobial_usage;
DROP TABLE IF EXISTS livestock_health;
DROP TABLE IF EXISTS farm_profiles;
DROP TABLE IF EXISTS users;

CREATE TABLE users (
  id INT AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(100) NOT NULL,
  email VARCHAR(100) UNIQUE NOT NULL,
  password_hash VARCHAR(255) NOT NULL,
  role ENUM('farmer', 'veterinarian', 'agri_officer') DEFAULT 'farmer',
  farm_name VARCHAR(150),
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE farm_profiles (
  id INT AUTO_INCREMENT PRIMARY KEY,
  user_id INT NOT NULL,
  farm_name VARCHAR(150),
  state VARCHAR(100),
  district VARCHAR(100),
  village VARCHAR(100),
  farm_size_acres DECIMAL(10,2),
  primary_crops JSON,
  livestock_types JSON,
  num_workers INT,
  registration_number VARCHAR(100),
  contact VARCHAR(20),
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (user_id) REFERENCES users(id)
);

CREATE TABLE livestock_health (
  id INT AUTO_INCREMENT PRIMARY KEY,
  user_id INT NOT NULL,
  animal_id VARCHAR(50),
  species VARCHAR(100),
  breed VARCHAR(100),
  count INT,
  health_status ENUM('healthy', 'sick', 'quarantined', 'under_treatment'),
  symptoms TEXT,
  vet_notes TEXT,
  date_checked DATE,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (user_id) REFERENCES users(id)
);

CREATE TABLE antimicrobial_usage (
  id INT AUTO_INCREMENT PRIMARY KEY,
  user_id INT NOT NULL,
  date_administered DATE NOT NULL,
  medicine_name VARCHAR(150),
  category ENUM('antibiotic','antifungal','antiparasitic','vaccine','other'),
  dosage DECIMAL(10,2),
  unit VARCHAR(20),
  species_treated VARCHAR(100),
  num_animals_treated INT,
  administered_by VARCHAR(100),
  purpose TEXT,
  withdrawal_period_days INT,
  notes TEXT,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (user_id) REFERENCES users(id)
);

CREATE TABLE visitor_log (
  id INT AUTO_INCREMENT PRIMARY KEY,
  user_id INT NOT NULL,
  visitor_name VARCHAR(100),
  contact VARCHAR(20),
  purpose ENUM('delivery','inspection','veterinary','worker','official','other'),
  vehicle_number VARCHAR(30),
  entry_point VARCHAR(100),
  entry_time DATETIME,
  exit_time DATETIME,
  sanitation_done BOOLEAN DEFAULT FALSE,
  remarks TEXT,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (user_id) REFERENCES users(id)
);

CREATE TABLE sanitation_records (
  id INT AUTO_INCREMENT PRIMARY KEY,
  user_id INT NOT NULL,
  date_cleaned DATE NOT NULL,
  area_cleaned VARCHAR(150),
  cleaning_method ENUM('manual','pressure_wash','chemical_spray','fumigation','other'),
  disinfectant_used VARCHAR(100),
  disinfectant_concentration VARCHAR(50),
  performed_by VARCHAR(100),
  duration_minutes INT,
  compliance_status ENUM('compliant','non_compliant','partial'),
  notes TEXT,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (user_id) REFERENCES users(id)
);

CREATE TABLE ai_insights (
  id INT AUTO_INCREMENT PRIMARY KEY,
  user_id INT NOT NULL,
  insight_type VARCHAR(100),
  prompt_used TEXT,
  ai_response TEXT,
  risk_level ENUM('low','medium','high','unknown') DEFAULT 'unknown',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (user_id) REFERENCES users(id)
);

CREATE TABLE user_settings (
  id INT AUTO_INCREMENT PRIMARY KEY,
  user_id INT NOT NULL,
  notification_email BOOLEAN DEFAULT TRUE,
  sanitation_reminders BOOLEAN DEFAULT TRUE,
  weekly_ai_summary BOOLEAN DEFAULT FALSE,
  preferred_language VARCHAR(40) DEFAULT 'English',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (user_id) REFERENCES users(id)
);

INSERT INTO users (name, email, password_hash, role, farm_name) VALUES
('Asha Patel', 'asha@example.com', '$2b$12$CwTycUXWue0Thq9StjUM0uJ8sFB/cFwtOGMaK9Sv6Jn8sew6MEhN2', 'farmer', 'Narmada Green Farm'),
('Dr. Ravi Menon', 'ravi@example.com', '$2b$12$CwTycUXWue0Thq9StjUM0uJ8sFB/cFwtOGMaK9Sv6Jn8sew6MEhN2', 'veterinarian', 'Vet Advisory Unit'),
('Meera Singh', 'meera@example.com', '$2b$12$CwTycUXWue0Thq9StjUM0uJ8sFB/cFwtOGMaK9Sv6Jn8sew6MEhN2', 'agri_officer', 'District Biosecurity Office'),
('Kiran Desai', 'kiran@example.com', '$2b$12$CwTycUXWue0Thq9StjUM0uJ8sFB/cFwtOGMaK9Sv6Jn8sew6MEhN2', 'farmer', 'Sunrise Dairy'),
('Neha Rao', 'neha@example.com', '$2b$12$CwTycUXWue0Thq9StjUM0uJ8sFB/cFwtOGMaK9Sv6Jn8sew6MEhN2', 'farmer', 'Riverbend Poultry');

INSERT INTO farm_profiles (user_id, farm_name, state, district, village, farm_size_acres, primary_crops, livestock_types, num_workers, registration_number, contact) VALUES
(1,'Narmada Green Farm','Gujarat','Anand','Karamsad',18.50,'["Wheat","Groundnut","Fodder"]','["Cattle","Goat"]',9,'GJ-FARM-1041','9876543210'),
(2,'Vet Advisory Unit','Kerala','Ernakulam','Aluva',2.00,'["Medicinal Plants"]','["Cattle","Poultry"]',4,'KL-VET-2002','9876500001'),
(3,'District Biosecurity Office','Madhya Pradesh','Indore','Sanwer',5.75,'["Soybean"]','["Poultry"]',6,'MP-AGR-8701','9876500002'),
(4,'Sunrise Dairy','Maharashtra','Pune','Mulshi',24.00,'["Maize","Fodder"]','["Cattle","Sheep"]',14,'MH-DAIRY-441','9876500003'),
(5,'Riverbend Poultry','Karnataka','Mandya','Srirangapatna',9.25,'["Ragi"]','["Poultry"]',8,'KA-POUL-991','9876500004');

INSERT INTO livestock_health (user_id, animal_id, species, breed, count, health_status, symptoms, vet_notes, date_checked) VALUES
(1,'AN-1001','Cattle','Gir',28,'healthy','','Routine check normal','2026-05-08'),
(1,'AN-1002','Goat','Jamunapari',16,'under_treatment','Mild cough','Isolate and monitor temperature','2026-05-09'),
(1,'AN-1003','Poultry','Layer',120,'healthy','','Vaccination due next week','2026-05-07'),
(1,'AN-1004','Cattle','Sahiwal',3,'sick','Reduced appetite','Consult veterinarian within 24 hours','2026-05-10'),
(1,'AN-1005','Sheep','Deccani',22,'quarantined','New arrivals','Seven day observation','2026-05-06');

INSERT INTO antimicrobial_usage (user_id, date_administered, medicine_name, category, dosage, unit, species_treated, num_animals_treated, administered_by, purpose, withdrawal_period_days, notes) VALUES
(1,'2026-05-04','Oxytetracycline','antibiotic',10,'ml','Cattle',2,'Dr. Ravi','Respiratory symptoms',7,'Follow dosage carefully'),
(1,'2026-05-05','Ivermectin','antiparasitic',5,'ml','Goat',8,'Asha Patel','Deworming',14,'Batch treatment'),
(1,'2026-05-06','ND Vaccine','vaccine',2,'ml','Poultry',120,'Kiran','Routine vaccination',0,'Cold chain maintained'),
(1,'2026-05-08','Oxytetracycline','antibiotic',10,'ml','Cattle',1,'Dr. Ravi','Follow-up',7,'Improving'),
(1,'2026-05-10','Multivitamin','other',20,'ml','Cattle',6,'Asha Patel','Supportive care',0,'Added to feed');

INSERT INTO visitor_log (user_id, visitor_name, contact, purpose, vehicle_number, entry_point, entry_time, exit_time, sanitation_done, remarks) VALUES
(1,'Feed Supplier','9000000001','delivery','GJ01AB1234','North Gate','2026-05-06 09:15:00','2026-05-06 10:05:00',true,'Tyres sprayed'),
(1,'Dr. Ravi Menon','9000000002','veterinary','','Main Gate','2026-05-08 14:30:00','2026-05-08 16:00:00',true,'Visited cattle shed'),
(1,'Inspection Team','9000000003','inspection','GJ01CD2211','Main Gate','2026-05-09 11:00:00','2026-05-09 12:30:00',true,'Compliance review'),
(1,'Milk Collector','9000000004','delivery','GJ05ZZ8080','Dairy Gate','2026-05-10 06:30:00','2026-05-10 07:00:00',false,'Repeat visitor'),
(1,'Farm Worker','9000000005','worker','','Worker Entry','2026-05-10 08:00:00',NULL,true,'Daily shift');

INSERT INTO sanitation_records (user_id, date_cleaned, area_cleaned, cleaning_method, disinfectant_used, disinfectant_concentration, performed_by, duration_minutes, compliance_status, notes) VALUES
(1,'2026-05-06','Animal Shed','chemical_spray','Virkon S','1%','Ramesh',45,'compliant','All pens covered'),
(1,'2026-05-07','Entry Gate','pressure_wash','Bleaching powder','2%','Sita',30,'partial','One footbath low'),
(1,'2026-05-08','Feed Storage','manual','Lime wash','Standard','Ramesh',55,'compliant','Dry storage verified'),
(1,'2026-05-09','Water Source','chemical_spray','Chlorine','50 ppm','Asha',25,'compliant','Tank covered'),
(1,'2026-05-10','Milking Area','manual','Phenyl','Diluted','Sita',20,'non_compliant','Cleaning delayed');

INSERT INTO ai_insights (user_id, insight_type, prompt_used, ai_response, risk_level) VALUES
(1,'Biosecurity Risk Score','Seed prompt','Summary: Current farm risk is medium.\nKey Findings:\n- One sick cattle record needs follow-up.\n- Visitor sanitation is mostly good.\nRisk Level: Medium\nRecommendations:\n- Complete milking area sanitation today.\n- Recheck treated animals within 48 hours.','medium'),
(1,'Livestock Health Analysis','Seed prompt','Summary: Most livestock are healthy.\nKey Findings:\n- Cattle need closer monitoring.\nRisk Level: Medium\nRecommendations:\n- Keep quarantined sheep separate.','medium'),
(1,'Sanitation Compliance Summary','Seed prompt','Summary: Compliance is improving.\nRisk Level: Low\nRecommendations:\n- Refill footbath daily.','low'),
(1,'Antimicrobial Usage Report','Seed prompt','Summary: Medicine usage appears controlled.\nRisk Level: Low\nRecommendations:\n- Record withdrawal period before milk sale.','low'),
(1,'Disease Outbreak Prediction','Seed prompt','Summary: Respiratory risk should be watched over the next 30 days.\nRisk Level: Medium\nRecommendations:\n- Improve shed ventilation.','medium');

INSERT INTO user_settings (user_id, notification_email, sanitation_reminders, weekly_ai_summary, preferred_language) VALUES
(1,true,true,true,'English'),
(2,true,true,false,'Malayalam'),
(3,true,false,true,'Hindi'),
(4,false,true,true,'Marathi'),
(5,true,true,false,'Kannada');
