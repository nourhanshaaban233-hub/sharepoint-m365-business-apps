USE Reports;
SELECT * FROM Departments;

-- Create Departments Table
CREATE TABLE Departments (
    department_id INT PRIMARY KEY,
    department_name VARCHAR(255) NOT NULL
);
select * from Departments
-- Create Regions Table
CREATE TABLE Regions (
    region_id INT PRIMARY KEY,
    region_name VARCHAR(255) NOT NULL
);
-- Create BusinessUnits Table
CREATE TABLE BusinessUnits (
    business_unit_id INT PRIMARY KEY,
    business_unit_name VARCHAR(255) NOT NULL,
    region_id INT,
    FOREIGN KEY (region_id) REFERENCES Regions(region_id)
);
select * from BusinessUnits
-- Create Links Table
CREATE TABLE Links (
    link_id INT PRIMARY KEY IDENTITY(1,1),
    link_type VARCHAR(50) NOT NULL,  -- e.g., 'Main',  'BU name' 
    link_url VARCHAR(255) ,
    department_id INT,
    business_unit_id INT,  -- NULL if the link is not associated with a business unit
    FOREIGN KEY (department_id) REFERENCES Departments(department_id),
    FOREIGN KEY (business_unit_id) REFERENCES BusinessUnits(business_unit_id)
);

-- Insert main link for Customer Excellence
INSERT INTO Links (link_type, link_url, department_id, business_unit_id)
VALUES
('Main', 'https://contoso.sharepoint.com/sites/ContosoGroup/PatientExperience/', 1, NULL);

-- Insert links for business units
INSERT INTO Links (link_type, link_url, department_id, business_unit_id)
VALUES
('Unit 02','https://contoso.sharepoint.com/sites/unit-02/BD/',1,9)

-- Create DocumentLibraries Table
CREATE TABLE DocumentLibraries (
    library_id INT PRIMARY KEY,
    library_name VARCHAR(255) NOT NULL,
    department_id INT,
    Doc_level VARCHAR(255), -- regional , group , BU name 
	link_id int,
    FOREIGN KEY (department_id) REFERENCES Departments(department_id),
	FOREIGN KEY (link_id) REFERENCES Links(link_id)
);


Select * from Links
select * from DocumentLibraries
-- Print all data from Departments table
SELECT * FROM Departments;
-- Print all data from Regions table
SELECT * FROM Regions;
-- Print all data from BusinessUnits table
SELECT * FROM BusinessUnits;
select * from Links
select * from DocumentLibraries
-- Create GroupReports Table
CREATE TABLE GroupReports (
    report_id INT PRIMARY KEY,
    report_name VARCHAR(255) NOT NULL,
	file_type VARCHAR(255),
    due_date_day int,
	due_date_week VARCHAR(50),
    frequency VARCHAR(50),
    library_id INT,
    department_id INT,
    folder_name VARCHAR(255),
    FOREIGN KEY (library_id) REFERENCES DocumentLibraries(library_id),
    FOREIGN KEY (department_id) REFERENCES Departments(department_id)
);
USE Reports;

-- Query to fetch report details with library and link based on report level
USE Reports;

INSERT INTO GroupReports (
    report_id, 
    report_name, 
    file_type,
    due_date_day, 
    due_date_week, 
    frequency, 
    library_id, 
    department_id, 
    folder_name
) VALUES 
    (1, 'Region 1 Service Monthly Report', 'Monthly Report', 20, null, 'Monthly', 2, 1, 'Monthly Report')

select * from GroupReports
-- Create RegionReports Table
CREATE TABLE RegionReports (
    report_id INT PRIMARY KEY,
    report_name VARCHAR(255) NOT NULL,
	file_type VARCHAR(255),
    due_date_day int,
	due_date_week VARCHAR(50),
    frequency VARCHAR(50),
    library_id INT,
    department_id INT,
    region_id INT,
    folder_name VARCHAR(255),
    FOREIGN KEY (library_id) REFERENCES DocumentLibraries(library_id),
    FOREIGN KEY (department_id) REFERENCES Departments(department_id),
    FOREIGN KEY (region_id) REFERENCES Regions(region_id)
);

INSERT INTO RegionReports (
    report_id, 
    report_name,
	file_type,
    due_date_day, 
    due_date_week, 
    frequency, 
    library_id, 
    department_id, 
    region_id, 
    folder_name
) VALUES 
    (1, 'Region 1 Service Monthly Report', 'Monthly Report' ,15, null , 'Monthly', 1, 1, 2, 'Monthly Reports'),
    (2, 'Region 1 Service Weekly Report Week 1', 'Weekly Report', null, 'Week 1', 'Weekly', 1, 1, 2, 'Weekly Reports'),
	(3, 'Region 1 Service Weekly Report Week 2', 'Weekly Report', null, 'Week 2', 'Weekly', 1, 1, 2, 'Weekly Reports'),
	(4, 'Region 1 Service Weekly Report Week 3', 'Weekly Report', null, 'Week 3', 'Weekly', 1, 1, 2, 'Weekly Reports')
select * from RegionReports

-- Create BusinessUnitReports Table
CREATE TABLE BusinessUnitReports (
    report_id INT PRIMARY KEY,
    report_name VARCHAR(255) NOT NULL,
    file_type VARCHAR(255),
    due_date_day int,
	due_date_week VARCHAR(50),
    frequency VARCHAR(50),
    library_id INT,
    department_id INT,
    region_id INT,
    business_unit_id INT,
    folder_name VARCHAR(255),
    FOREIGN KEY (library_id) REFERENCES DocumentLibraries(library_id),
    FOREIGN KEY (department_id) REFERENCES Departments(department_id),
    FOREIGN KEY (region_id) REFERENCES Regions(region_id),
    FOREIGN KEY (business_unit_id) REFERENCES BusinessUnits(business_unit_id)
);

SELECT
    BR.report_id,
    BR.report_name,
	BR.file_type,
    BU.business_unit_name
FROM
    BusinessUnitReports BR
JOIN
    BusinessUnits BU ON BR.business_unit_id = BU.business_unit_id
WHERE
    BU.business_unit_name = 'Unit 01'; -- Use a single '=' for comparison

select * from RegionReports
INSERT INTO BusinessUnitReports (
    report_name, 
	file_type,
    due_date_day, 
    due_date_week, 
    frequency, 
    library_id, 
    department_id, 
    region_id, 
    business_unit_id, 
    folder_name
) VALUES 
	-- insert into CX doc
    ( 'Weekly CX Manager Report Week 1', 'Weekly report',null, 'Week 1', 'Weekly', 9 , 1, 2, 9, null),
	( 'Weekly CX Manager Report Week 2', 'Weekly report', null, 'Week 2', 'Weekly', 9 , 1, 2, 9, null),
    ( 'Weekly CX Manager Report Week 3', 'Weekly report', null, 'Week 3', 'Weekly', 9, 1, 2, 9, null),
    ('Monthly CX Manager Report', 'Monthly report' , 7, null, 'Monthly', 9 , 1, 2, 9, null),

	-- insert into pX doc
	-- insert daily 
    ( 'Daily PX Report','Daily report', null, null, 'Daily', 10 , 1, 2, 9, null),
	-- insert weekly 
	( 'Weekly PX Report Week 1', 'PX Weekly Report',null,'Week 1', 'Weekly', 10 , 1, 2, 9, null),
	('Weekly PX Report Week 2', 'PX Weekly Report', null,'Week 2', 'Weekly', 10, 1, 2, 9, null),
	( 'Weekly PX Report Week 3', 'PX Weekly Report', null,'Week 3', 'Weekly', 10 , 1, 2, 9, null),


	( 'Weekly HCAPS OPD Week 1', 'HCAPS',null,'Week 1', 'Weekly', 10 , 1, 2, 9,null),
	( 'Weekly HCAPS OPD Week 2', 'HCAPS',null,'Week 2', 'Weekly', 10 , 1, 2, 9, null),
	( 'Weekly HCAPS OPD Week 3', 'HCAPS',null,'Week 3', 'Weekly', 10 , 1, 2, 9, null),

	-- insert Monthlty
	( 'Monthly HCAPS OPD Report','HCAPS', 5 ,null, 'Monthly', 10 , 1, 2, 9, null),
	( 'Monthly Customer Support Report', 'Monthly report',5 ,null, 'Monthly',10 , 1, 2, 9, null),
	('Monthly Exclusive NPS Report','Monthly report', 5 ,null, 'Monthly', 10 , 1, 2, 9, null),
	( 'Monthly OPD doctor satisfaction Report', 'Monthly report', 5 ,null, 'Monthly', 10 , 1, 2, 9, null),
	('Monthly PX Manager Report','Monthly report', 5 ,null, 'Monthly', 10 , 1, 2, 9, null),
	('Monthly Unit 02 Event Plan Report','Monthly report', 5 ,null, 'Monthly', 10 , 1, 2, 9, null)


SELECT 
    dl.library_name,
    bur.report_id,
    bur.report_name,
    bur.file_type,
    bur.due_date_day,
    bur.due_date_week,
    bur.frequency,
    bur.folder_name,
    bu.business_unit_name
FROM 
    DocumentLibraries dl
JOIN 
    BusinessUnitReports bur ON dl.library_id = bur.library_id
JOIN
    BusinessUnits bu ON bur.business_unit_id = bu.business_unit_id;

select * from BusinessUnitReports
SELECT
    BR.report_id,
    BR.report_name,
	BR.file_type,
    DL.library_name AS DocumentLibraryName,
    BU.business_unit_name AS BusinessUnitName
FROM
    BusinessUnitReports BR
JOIN
    DocumentLibraries DL ON BR.library_id = DL.library_id
JOIN
    BusinessUnits BU ON BR.business_unit_id = BU.business_unit_id
WHERE
    BU.business_unit_name = 'Unit 03'; -- Replace with the actual business unit name


-- Query to map RegionReports with actual values
SELECT
    rr.report_name,
    rr.file_type,
    rr.due_date_day,
    rr.due_date_week,
    rr.frequency,
    dl.library_name AS library_name,
    l.link_url AS link_url,
    d.department_name AS department_name,
    r.region_name AS region_name
FROM
    RegionReports rr
    -- Join with DocumentLibraries to get library name
    LEFT JOIN DocumentLibraries dl ON rr.library_id = dl.library_id
    -- Join with Links to get link URL
    LEFT JOIN Links l ON dl.link_id = l.link_id
    -- Join with Departments to get department name
    LEFT JOIN Departments d ON rr.department_id = d.department_id
    -- Join with Regions to get region name
    LEFT JOIN Regions r ON rr.region_id = r.region_id;

USE Reports;
-- Query to map BusinessUnitReports with actual values
SELECT
    bur.report_name,
    bur.file_type,
    bur.due_date_day,
    bur.due_date_week,
    bur.frequency,
    dl.library_name AS library_name,
    l.link_url AS link_url,
    d.department_name AS department_name,
    r.region_name AS region_name,
    bu.business_unit_name AS business_unit_name
FROM
    BusinessUnitReports bur
    -- Join with DocumentLibraries to get library name
    LEFT JOIN DocumentLibraries dl ON bur.library_id = dl.library_id
    -- Join with Links to get link URL
    LEFT JOIN Links l ON dl.link_id = l.link_id
    -- Join with Departments to get department name
    LEFT JOIN Departments d ON bur.department_id = d.department_id
    -- Join with Regions to get region name
    LEFT JOIN Regions r ON bur.region_id = r.region_id
    -- Join with BusinessUnits to get business unit name
    LEFT JOIN BusinessUnits bu ON bur.business_unit_id = bu.business_unit_id;




USE Reports;

-- Query to map GroupReports with actual values
SELECT
    gr.report_name,
    gr.file_type,
    gr.due_date_day,
    gr.due_date_week,
    gr.frequency,
    dl.library_name AS library_name,
    l.link_url AS link_url,
    d.department_name AS department_name
FROM
    GroupReports gr
    -- Join with DocumentLibraries to get library name
    LEFT JOIN DocumentLibraries dl ON gr.library_id = dl.library_id
    -- Join with Links to get link URL
    LEFT JOIN Links l ON dl.link_id = l.link_id
    -- Join with Departments to get department name
    LEFT JOIN Departments d ON gr.department_id = d.department_id;


	USE Reports;

-- Query to map BusinessUnitReports with actual values, filtered by region and department names
SELECT
    bur.report_name,
    bur.file_type,
    bur.due_date_day,
    bur.due_date_week,
    bur.frequency,
    dl.library_name AS library_name,
    l.link_url AS link_url,
    d.department_name AS department_name,
    r.region_name AS region_name,
    bu.business_unit_name AS business_unit_name
FROM
    BusinessUnitReports bur
    -- Join with DocumentLibraries to get library name
    LEFT JOIN DocumentLibraries dl ON bur.library_id = dl.library_id
    -- Join with Links to get link URL
    LEFT JOIN Links l ON dl.link_id = l.link_id
    -- Join with Departments to get department name
    LEFT JOIN Departments d ON bur.department_id = d.department_id
    -- Join with Regions to get region name
    LEFT JOIN Regions r ON bur.region_id = r.region_id
    -- Join with BusinessUnits to get business unit name
    LEFT JOIN BusinessUnits bu ON bur.business_unit_id = bu.business_unit_id
WHERE
    d.department_name = 'Customer Excellence' -- Replace with your department name
    AND r.region_name = 'Egypt' -- Replace with your region name
select * from DocumentLibraries





