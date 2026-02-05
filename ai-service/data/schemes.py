"""
Dynamic Government Scheme Data
Schemes stored as unstructured text for runtime analysis by AI agents
NO hardcoded eligibility rules - agents must infer constraints dynamically
"""

GOVERNMENT_SCHEMES = [
    {
        "id": "pm-kisan",
        "name": "PM-KISAN (Pradhan Mantri Kisan Samman Nidhi)",
        "category": "Agriculture",
        "targetGender": "all",  # Pre-filter only, NOT eligibility rule
        "description": """
The Pradhan Mantri Kisan Samman Nidhi (PM-KISAN) is a Central Sector Scheme that provides income support to all landholding farmers' families across the country. Under this scheme, eligible farmer families receive financial benefit of Rs. 6000 per year in three equal installments of Rs. 2000 each every four months.

Eligibility Criteria:
All landholding farmers' families are eligible for this scheme. A farmer family is defined as comprising of husband, wife and minor children who collectively own cultivable land as per land records of the concerned State/UT.

Exclusions apply to:
- All Institutional Land holders
- Farmer families in which one or more members is a Constitutional post holder, Minister, State Minister, Member of Lok Sabha, Rajya Sabha, State Legislative Assemblies, Municipal Corporation
- All serving or retired officers and employees of Central/State Government Ministries, PSUs, and Autonomous bodies
- All superannuated/retired pensioners whose monthly pension is Rs. 10,000 or more
- Income Tax payers in last assessment year
- Professionals like Doctors, Engineers, Lawyers, Chartered Accountants, and Architects registered with Professional bodies

There are no specific age, gender, or income ceiling requirements for this scheme.
        """,
        "benefits": [
            "Rs. 6000 per year in three installments",
            "Direct Benefit Transfer to bank account",
            "Financial assistance for agricultural inputs"
        ],
        "officialLink": "https://pmkisan.gov.in/"
    },
    {
        "id": "pmjay",
        "name": "Ayushman Bharat Pradhan Mantri Jan Arogya Yojana (PM-JAY)",
        "category": "Health",
        "targetGender": "all",
        "description": """
Ayushman Bharat Pradhan Mantri Jan Arogya Yojana (AB PM-JAY) is the world's largest health assurance scheme which aims at providing a health cover of Rs. 5 lakh per family per year for secondary and tertiary care hospitalization to the bottom 40% of India's poor and vulnerable population.

Eligibility Criteria:
The scheme provides coverage to poor and vulnerable families identified through the Socio-Economic Caste Census (SECC) 2011 data. Families are automatically identified based on deprivation and occupational criteria in rural and urban areas.

Rural families eligible if they meet any of the following:
- Living in only one room with kucha walls and kucha roof
- No adult member between age 16 to 59 years
- Female headed household with no adult male member between age 16 to 59 years
- Disabled member and no able-bodied adult member
- SC/ST households
- Landless households deriving major part of their income from manual casual labour

Urban families eligible based on occupational categories including:
- Ragpicker, Beggar, Domestic worker
- Street vendor, Cobbler, Sweeper/Sanitation worker
- Construction worker, Plumber, Mason, Labour, Painter
- Transport worker, Conductor, Helper, Cart puller, Rickshaw puller
- Electrician, Mechanic, Assembler, Repair worker
- Washerman, Chowkidar
- Waiter, Delivery assistant, Attendant, Welder
- Home-based worker, Artisan, Handicraft worker, Tailor

There is no age restriction. The scheme covers the entire family including dependent children. There is no income ceiling explicitly mentioned, but families are identified based on SECC deprivation criteria which implicitly targets economically weaker sections.
        """,
        "benefits": [
            "Rs. 5 lakh health cover per family per year",
            "Cashless and paperless treatment",
            "Covers pre and post hospitalization expenses",
            "Coverage for secondary and tertiary care"
        ],
        "officialLink": "https://pmjay.gov.in/"
    },
    {
        "id": "nfsa",
        "name": "National Food Security Act (NFSA)",
        "category": "Food Security",
        "targetGender": "all",
        "description": """
The National Food Security Act, 2013 (also Right to Food Act) is an Act of the Parliament of India which aims to provide subsidized food grains to approximately two thirds of India's population. It converts the food security system from welfare approach to rights based approach.

Eligibility Criteria:
The Act covers up to 75% of the rural population and 50% of the urban population for receiving subsidized food grains under Targeted Public Distribution System (TPDS), thus covering about two-thirds of the population.

Priority Households are those which are poor and vulnerable based on the following criteria or as identified by State Governments:
- Households without shelter or living in dilapidated shelter
- Destitute, living on alms
- Manual scavengers
- Primitive tribal groups
- Legally released bonded labourers

Antyodaya Anna Yojana (AAY) households (poorest of the poor):
- Families headed by widows or terminally ill persons or disabled persons or persons aged 60 years or more with no assured means of subsistence or societal support
- Widows or terminally ill persons or disabled persons or persons aged 60 years or more with no assured means of subsistence or societal support
- All primitive tribal households
- Landless agricultural labourers, marginal farmers, rural artisans/craftsmen
- Eligible Households identified by States based on SECC data

Benefits are provided irrespective of age or gender, but certain vulnerable groups (elderly above 60, widows, disabled) receive priority consideration.
        """,
        "benefits": [
            "5 kg food grains per person per month for Priority Households at Rs. 2/kg for wheat and Rs. 3/kg for rice",
            "35 kg food grains per household per month for AAY households at Rs. 2/kg for wheat and Rs. 3/kg for rice"
        ],
        "officialLink": "https://nfsa.gov.in/"
    },
    {
        "id": "pmegp",
        "name": "Prime Minister's Employment Generation Programme (PMEGP)",
        "category": "Business / Startup",
        "targetGender": "all",
        "description": """
The Prime Minister's Employment Generation Programme (PMEGP) is a credit-linked subsidy programme administered by the Ministry of Micro, Small and Medium Enterprises. The scheme aims at generating self-employment opportunities through establishment of micro-enterprises in the non-farm sector by helping traditional artisans and unemployed youth.

Eligibility Criteria:
Any individual above 18 years of age can apply for setting up of project/unit under PMEGP.

Educational Qualification:
- For projects costing above Rs. 10 lakh in the manufacturing sector and above Rs. 5 lakh in the business/service sector, the beneficiary should have studied at least up to VIII standard
- Only new projects are considered for sanction under PMEGP
- Beneficiary should not have availed any subsidy under any other scheme of the Government for the same project

Special Categories receive higher subsidy:
- General Category: 15% subsidy for projects in urban areas, 25% for rural areas
- Special Categories (SC/ST/OBC/Minorities/Women/Ex-servicemen/Physically Handicapped/NER/Hill and Border areas): 25% subsidy for urban areas, 35% for rural areas

There is no upper age limit. There is no explicit income ceiling mentioned. The scheme is available to all citizens regardless of gender, but women receive special category benefits (higher subsidy rates).
        """,
        "benefits": [
            "15-35% subsidy on project cost depending on category and location",
            "Maximum project cost: Rs. 50 lakh for manufacturing, Rs. 20 lakh for service",
            "Training support for skill development",
            "Easy credit linkage with banks"
        ],
        "officialLink": "https://www.kviconline.gov.in/pmegpeportal/pmegphome/index.jsp"
    },
    {
        "id": "sukanya-samriddhi",
        "name": "Sukanya Samriddhi Yojana",
        "category": "Women Welfare",
        "targetGender": "female",
        "description": """
Sukanya Samriddhi Yojana is a savings scheme for the girl child launched as a part of the 'Beti Bachao Beti Padhao' campaign. It is a small deposit scheme for the welfare and education of the girl child.

Eligibility Criteria:
The account can be opened in the name of a girl child from the date of her birth till she attains the age of 10 years. Only a natural or legal guardian of the girl child can open the account.

Account Opening Rules:
- A maximum of two accounts can be opened for two different girl children of the family
- In case of twins or triplets, more than two accounts can be opened with proof

Age Criteria:
- The girl child must be below 10 years of age at the time of account opening
- The account will mature 21 years from the date of opening OR when the girl child gets married after turning 18 years of age, whichever is earlier

There is no income ceiling for this scheme. The scheme is exclusively for girl children, making gender a mandatory requirement. Parents or legal guardians (of any gender) can open the account.
        """,
        "benefits": [
            "Attractive interest rate (currently around 8% per annum, revised quarterly)",
            "Tax benefits under Section 80C of Income Tax Act",
            "Partial withdrawal allowed after girl turns 18 years for education",
            "Secure investment backed by Government of India"
        ],
        "officialLink": "https://www.india.gov.in/sukanya-samriddhi-yojana"
    },
    {
        "id": "stand-up-india",
        "name": "Stand-Up India Scheme",
        "category": "Business / Startup",
        "targetGender": "all",  # Though women and SC/ST get priority
        "description": """
Stand-Up India Scheme was launched to promote entrepreneurship among SC/ST and Women entrepreneurs. The scheme facilitates bank loans between Rs. 10 lakh and Rs. 1 crore to at least one Scheduled Caste (SC) or Scheduled Tribe (ST) borrower and at least one woman borrower per bank branch for setting up a greenfield enterprise.

Eligibility Criteria:
The beneficiary should be:
- A Scheduled Caste (SC) or Scheduled Tribe (ST) person AND/OR a Woman
- Above 18 years of age
- Loans are available for greenfield projects (first-time entrepreneurs only) in manufacturing, services or trading sector

Greenfield Enterprise Definition:
- The enterprise should not be an existing one
- In case of non-individual enterprises, 51% of the shareholding and controlling stake should be held by either an SC/ST and/or Woman entrepreneur

Loan Details:
- Loan amount: Between Rs. 10 lakh to Rs. 1 crore
- Composite loan for setting up a greenfield enterprise (new venture) in manufacturing, services, agri-allied activities or the trading sector

There is no upper age limit mentioned. There is no explicit income ceiling. Gender plays a role as women are one of the primary target beneficiary categories along with SC/ST persons.
        """,
        "benefits": [
            "Loan between Rs. 10 lakh to Rs. 1 crore",
            "Composite loan including working capital",
            "Relaxed margin money requirements",
            "Structured 7-year repayment with 18-month moratorium",
            "Credit Guarantee coverage"
        ],
        "officialLink": "https://www.standupmitra.in/"
    },
    {
        "id": "pmay-urban",
        "name": "Pradhan Mantri Awas Yojana - Urban (PMAY-U)",
        "category": "Housing",
        "targetGender": "all",
        "description": """
Pradhan Mantri Awas Yojana - Urban (PMAY-U) is a flagship mission of Government of India being implemented by Ministry of Housing and Urban Affairs (MoHUA). It aims at providing housing for all in urban areas by year 2022.

Eligibility Criteria:
The scheme targets urban poor including slum dwellers for providing 'pucca' houses with basic amenities.

Beneficiary Family:
A beneficiary family is defined as comprising husband, wife and unmarried children. The family should not own a pucca house either in his/her name or in the name of any member of his/her family in any part of India.

Income Categories:
- Economically Weaker Section (EWS): Annual household income up to Rs. 3 lakh
- Lower Income Group (LIG): Annual household income between Rs. 3 lakh to Rs. 6 lakh
- Middle Income Group-I (MIG-I): Annual household income between Rs. 6 lakh to Rs. 12 lakh
- Middle Income Group-II (MIG-II): Annual household income between Rs. 12 lakh to Rs. 18 lakh

Special Provisions:
- Adult earning members can be treated as separate households for the purpose of this scheme
- Priority is given to households with women as head of household or with adult women members
- Preference to SC/ST, Minorities, persons with disabilities, transgenders, single women, senior citizens

There is no specific age restriction. Income ceiling varies by category (maximum Rs. 18 lakh for MIG-II). While gender is not a mandatory criterion, women-headed households receive priority.
        """,
        "benefits": [
            "Interest subsidy on home loans (varies by income category)",
            "Rs. 2.67 lakh to Rs. 2.35 lakh subsidy for EWS/LIG categories",
            "Rs. 2.35 lakh to Rs. 2.20 lakh subsidy for MIG categories",
            "Pucca house with basic amenities"
        ],
        "officialLink": "https://pmaymis.gov.in/"
    },
    {
        "id": "national-apprenticeship",
        "name": "National Apprenticeship Promotion Scheme (NAPS)",
        "category": "Skill Development",
        "targetGender": "all",
        "description": """
The National Apprenticeship Promotion Scheme (NAPS) was launched to promote apprenticeship training and increase the engagement of apprentices. The scheme provides financial support to establishments undertaking apprenticeship programmes.

Eligibility Criteria for Apprentices:
- Age: Between 14 to 21 years for trade apprentices (can be extended up to 24 years for technical graduates)
- Educational Qualification: Varies based on apprenticeship type
  - For trade apprenticeship: Should have passed 5th standard for certain trades, 8th standard for most trades
  - For graduate/technician apprenticeship: Relevant degree/diploma in engineering or technology
  - For optional trade apprenticeship: Class 5th pass

Types of Apprenticeship:
1. Trade Apprenticeship: For ITI certificate holders or those who have completed vocational courses
2. Graduate/Technician Apprenticeship: For engineering degree/diploma holders
3. Optional Trade Apprenticeship: For any other skilled trade not covered under above

Stipend:
- Minimum stipend is fixed and varies by trade and qualification
- Government shares 25% of stipend (maximum Rs. 1,500 per month) for apprentices engaged under NAPS

There is no gender restriction - both men and women can apply. Income ceiling is not explicitly mentioned as a criterion.
        """,
        "benefits": [
            "On-the-job training in industry",
            "Monthly stipend during training",
            "25% of stipend reimbursed by government to employer",
            "Skill certification on completion",
            "Enhanced employability"
        ],
        "officialLink": "https://apprenticeshipindia.gov.in/"
    }
]


def get_all_schemes():
    """Return all schemes as text-based data"""
    return GOVERNMENT_SCHEMES


def get_schemes_by_category(category: str):
    """Filter schemes by category"""
    return [s for s in GOVERNMENT_SCHEMES if s["category"] == category]


def get_schemes_by_gender(gender: str):
    """
    Pre-filter schemes by gender BEFORE AI analysis
    This is a hard constraint, not an eligibility rule
    """
    if gender.lower() == "male":
        # Exclude female-only schemes
        return [s for s in GOVERNMENT_SCHEMES if s["targetGender"] != "female"]
    elif gender.lower() == "female":
        # Include all schemes (women can access all + women-specific)
        return GOVERNMENT_SCHEMES
    else:
        # Other genders: exclude explicitly gendered schemes
        return [s for s in GOVERNMENT_SCHEMES if s["targetGender"] == "all"]
