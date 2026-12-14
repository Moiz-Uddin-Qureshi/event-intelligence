package com.eventintelligence.config;

import com.eventintelligence.entity.*;
import com.eventintelligence.repository.CityRepository;
import com.eventintelligence.repository.EventCategoryRepository;
import com.eventintelligence.repository.EventRepository;
import com.eventintelligence.repository.OrganizerRepository;
import com.eventintelligence.repository.UserRepository;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.CommandLineRunner;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.time.LocalTime;
import java.util.*;

/**
 * Seeds development users, categories, organizers, and 33 DEMO DATA events across Indore, MP, India
 * only when the database tables are empty.
 */
@Component
public class DataInitializer implements CommandLineRunner {

    private final UserRepository userRepository;
    private final EventCategoryRepository categoryRepository;
    private final OrganizerRepository organizerRepository;
    private final EventRepository eventRepository;
    private final CityRepository cityRepository;
    private final PasswordEncoder passwordEncoder;

    @Value("${app.seed.enabled:true}")
    private boolean seedEnabled;

    @Value("${app.seed.admin.name:Indore Event Admin}")
    private String adminName;

    @Value("${app.seed.admin.email:admin@eventpulse.in}")
    private String adminEmail;

    @Value("${app.seed.admin.password:Admin@123}")
    private String adminPassword;

    @Value("${app.seed.user.name:Demo Explorer}")
    private String demoUserName;

    @Value("${app.seed.user.email:user@eventpulse.in}")
    private String demoUserEmail;

    @Value("${app.seed.user.password:User@123}")
    private String demoUserPassword;

    public DataInitializer(
            UserRepository userRepository,
            EventCategoryRepository categoryRepository,
            OrganizerRepository organizerRepository,
            EventRepository eventRepository,
            CityRepository cityRepository,
            PasswordEncoder passwordEncoder) {
        this.userRepository = userRepository;
        this.categoryRepository = categoryRepository;
        this.organizerRepository = organizerRepository;
        this.eventRepository = eventRepository;
        this.cityRepository = cityRepository;
        this.passwordEncoder = passwordEncoder;
    }

    @Override
    @Transactional
    public void run(String... args) {
        if (!seedEnabled) {
            return;
        }
        seedUsers();
        seedCities();
        Map<String, EventCategory> categories = seedCategories();
        seedIndoreEvents(categories);
    }

    private void seedUsers() {
        if (!userRepository.existsByEmail(adminEmail.toLowerCase())) {
            userRepository.save(new User(
                    adminName,
                    adminEmail.toLowerCase(),
                    passwordEncoder.encode(adminPassword),
                    Role.ADMIN));
        }
        if (!userRepository.existsByEmail(demoUserEmail.toLowerCase())) {
            userRepository.save(new User(
                    demoUserName,
                    demoUserEmail.toLowerCase(),
                    passwordEncoder.encode(demoUserPassword),
                    Role.USER));
        }
    }

    private void seedCities() {
        List<City> defaults = List.of(
                new City("Indore", "Madhya Pradesh", "India", "Rajwada Palace",
                        "Discover What's Happening in Indore",
                        "Discover technology meetups, marathons, cultural melas and exciting events in the heart of Madhya Pradesh.",
                        22.7196, 75.8577, 12,
                        "https://thumb.wikimedia.org/wikipedia/commons/thumb/e/e1/Indore_Rajwada01.jpg/3840px-Indore_Rajwada01.jpg", true),
                new City("Delhi", "Delhi", "India", "India Gate",
                        "Discover What's Happening in Delhi",
                        "Explore technology events, cultural festivals, exhibitions and experiences across India's capital.",
                        28.6139, 77.2090, 11,
                        "https://upload.wikimedia.org/wikipedia/commons/3/3b/India_Gate_front.jpg", true),
                new City("Mumbai", "Maharashtra", "India", "Gateway of India",
                        "Discover What's Happening in Mumbai",
                        "Explore business events, entertainment, cultural festivals and exciting experiences across Mumbai.",
                        19.0760, 72.8777, 11,
                        "https://upload.wikimedia.org/wikipedia/commons/3/3a/Mumbai_03-2016_30_Gateway_of_India.jpg", true),
                new City("Jaipur", "Rajasthan", "India", "Hawa Mahal",
                        "Discover What's Happening in Jaipur",
                        "Experience royal heritage festivals, art exhibitions, literature fests and vibrant cultural gatherings in the Pink City.",
                        26.9124, 75.7873, 12,
                        "https://upload.wikimedia.org/wikipedia/commons/4/41/East_facade_Hawa_Mahal_Jaipur_from_ground_level_%28July_2022%29_-_img_01.jpg", true),
                new City("Bengaluru", "Karnataka", "India", "Vidhana Soudha",
                        "Discover What's Happening in Bengaluru",
                        "Join AI summits, developer hackathons, startup expos and live music nights across India's tech capital.",
                        12.9716, 77.5946, 12,
                        "https://thumb.wikimedia.org/wikipedia/commons/thumb/c/ce/Lighting_of_Vidhana_Soudha.jpg/3840px-Lighting_of_Vidhana_Soudha.jpg", true),
                new City("Hyderabad", "Telangana", "India", "Charminar",
                        "Discover What's Happening in Hyderabad",
                        "Explore deep-tech conferences, culinary festivals, startup forums and cultural showcases in the City of Pearls.",
                        17.3850, 78.4867, 12,
                        "https://upload.wikimedia.org/wikipedia/commons/7/71/Charminar_Hyderabad_1.jpg", true),
                new City("Pune", "Maharashtra", "India", "Shaniwar Wada",
                        "Discover What's Happening in Pune",
                        "Discover academic symposiums, engineering meetups, marathons and classical arts across the Oxford of the East.",
                        18.5204, 73.8567, 12,
                        "https://thumb.wikimedia.org/wikipedia/commons/thumb/4/4d/Front_view_of_Shaniwar_Wada_illuminated.jpg/3840px-Front_view_of_Shaniwar_Wada_illuminated.jpg", true),
                new City("Kolkata", "West Bengal", "India", "Victoria Memorial",
                        "Discover What's Happening in Kolkata",
                        "Celebrate literary festivals, art exhibitions, heritage walks and live performances in the City of Joy.",
                        22.5726, 88.3639, 12,
                        "https://thumb.wikimedia.org/wikipedia/commons/thumb/7/72/Victoria_Memorial_situated_in_Kolkata.jpg/3840px-Victoria_Memorial_situated_in_Kolkata.jpg", true),
                new City("Agra", "Uttar Pradesh", "India", "Taj Mahal",
                        "Discover What's Happening in Agra",
                        "Explore cultural heritage festivals, craft melas, photography walks and exhibitions in historic Agra.",
                        27.1767, 78.0081, 12,
                        "https://upload.wikimedia.org/wikipedia/commons/1/1d/Taj_Mahal_%28Edited%29.jpeg", false),
                new City("Chennai", "Tamil Nadu", "India", "Marina Beach",
                        "Discover What's Happening in Chennai",
                        "Discover SaaS conferences, classical music seasons, coastal marathons and culinary fairs in Chennai.",
                        13.0827, 80.2707, 12,
                        "https://thumb.wikimedia.org/wikipedia/commons/thumb/d/d9/Chennai_-_bird%27s-eye_view.jpg/3840px-Chennai_-_bird%27s-eye_view.jpg", false),
                new City("Varanasi", "Uttar Pradesh", "India", "Dashashwamedh Ghat",
                        "Discover What's Happening in Varanasi",
                        "Experience classical music gatherings, cultural heritage festivals and concerts along the Ganga Ghats.",
                        25.3176, 82.9739, 12,
                        "https://thumb.wikimedia.org/wikipedia/commons/thumb/a/ad/Dasaswamedh_ghat-varanasi_india-andres_larin.jpg/3840px-Dasaswamedh_ghat-varanasi_india-andres_larin.jpg", false),
                new City("Bhopal", "Madhya Pradesh", "India", "Upper Lake",
                        "Discover What's Happening in Bhopal",
                        "Explore lakeside cultural festivals, design fairs, educational seminars and outdoor sports in the City of Lakes.",
                        23.2599, 77.4126, 12,
                        "https://thumb.wikimedia.org/wikipedia/commons/thumb/c/ca/Upper_Lake%2C_Bhopal%2C_M.P.jpg/3840px-Upper_Lake%2C_Bhopal%2C_M.P.jpg", false),
                new City("Ujjain", "Madhya Pradesh", "India", "Mahakaleshwar Temple",
                        "Discover What's Happening in Ujjain",
                        "Discover heritage cultural melas, classical arts and community events in ancient Ujjain.",
                        23.1765, 75.7885, 13,
                        "https://thumb.wikimedia.org/wikipedia/commons/thumb/7/75/Mahakaleshwar_Temple%2C_Ujjain.jpg/3840px-Mahakaleshwar_Temple%2C_Ujjain.jpg", false),
                new City("Surat", "Gujarat", "India", "Surat Castle",
                        "Discover What's Happening in Surat",
                        "Connect at textile & diamond business expos, startup summits and vibrant street food festivals in Surat.",
                        21.1702, 72.8311, 12,
                        "https://upload.wikimedia.org/wikipedia/commons/4/47/Bharthana_Althan_area.jpg", false),
                new City("Ahmedabad", "Gujarat", "India", "Sabarmati Riverfront",
                        "Discover What's Happening in Ahmedabad",
                        "Explore riverfront festivals, Navratri celebrations, industrial expos and architecture walks in Ahmedabad.",
                        23.0225, 72.5714, 12,
                        "https://thumb.wikimedia.org/wikipedia/commons/thumb/d/d0/Sabarmati_1_Madhur.jpg/3840px-Sabarmati_1_Madhur.jpg", false),
                new City("Dehradun", "Uttarakhand", "India", "Clock Tower & Foothills",
                        "Discover What's Happening in Dehradun",
                        "Discover literary summits, eco-tourism expos and Himalayan outdoor events in scenic Dehradun.",
                        30.3165, 78.0322, 12,
                        "https://upload.wikimedia.org/wikipedia/commons/e/e2/Dehradun_view_from_maggi_point.jpg", false),
                new City("Chandigarh", "Chandigarh", "India", "Open Hand Monument",
                        "Discover What's Happening in Chandigarh",
                        "Explore design symposiums, rose festivals, fitness marathons and startup meetups in The City Beautiful.",
                        30.7333, 76.7794, 12,
                        "https://upload.wikimedia.org/wikipedia/commons/7/76/Open_Hand_monument%2C_Chandigarh.jpg", false),
                new City("Lucknow", "Uttar Pradesh", "India", "Hazratganj & Imambara",
                        "Discover What's Happening in Lucknow",
                        "Discover literary festivals, Awadhi culinary fairs, craft expos and cultural evenings in Lucknow.",
                        26.8467, 80.9462, 12,
                        "https://upload.wikimedia.org/wikipedia/commons/5/51/Harzratganj_Market%2C_Lucknow.jpg", false),
                new City("Kochi", "Kerala", "India", "Kochi Marine Drive",
                        "Discover What's Happening in Kochi",
                        "Experience contemporary art biennales, maritime tech summits and coastal festivals in Kochi.",
                        9.9312, 76.2673, 12,
                        "https://upload.wikimedia.org/wikipedia/commons/8/8f/Kochi_Skyline.jpg", false),
                new City("Udaipur", "Rajasthan", "India", "City Palace",
                        "Discover What's Happening in Udaipur",
                        "Celebrate lakeside music festivals, heritage art shows and destination conferences in Udaipur.",
                        24.5854, 73.7125, 12,
                        "https://upload.wikimedia.org/wikipedia/commons/6/6f/Evening_view%2C_City_Palace%2C_Udaipur.jpg", false)
        );

        for (City city : defaults) {
            if (cityRepository.findByNameIgnoreCase(city.getName()).isEmpty()) {
                cityRepository.save(city);
            }
        }
    }

    private Map<String, EventCategory> seedCategories() {
        record CategorySeed(String name, String description, String color, String iconName) {}
        List<CategorySeed> defs = List.of(
                new CategorySeed("Technology", "Tech summits, AI workshops, hackathons, cloud, security & developer meetups", "#4f46e5", "Cpu"),
                new CategorySeed("Running & Sports", "City marathons, night runs, fitness runs, cycling & wellness championships", "#059669", "Trophy"),
                new CategorySeed("Mela & Cultural", "Trade fairs, cultural utsavs, handicraft melas, garba & food carnivals", "#ea580c", "Sparkles"),
                new CategorySeed("Educational", "Career fairs, college tech fests, coding contests, robotics & science expos", "#2563eb", "GraduationCap"),
                new CategorySeed("Business & Entertainment", "Startup business expos, entrepreneurship summits, music, photo & art shows", "#9333ea", "Briefcase")
        );

        Map<String, EventCategory> saved = new LinkedHashMap<>();
        for (CategorySeed seed : defs) {
            EventCategory cat = categoryRepository
                    .findByCategoryNameIgnoreCase(seed.name())
                    .orElseGet(() -> new EventCategory(seed.name(), seed.description(), seed.color(), seed.iconName()));
            if (cat.getColor() == null) cat.setColor(seed.color());
            if (cat.getIconName() == null) cat.setIconName(seed.iconName());
            cat = categoryRepository.save(cat);
            saved.put(seed.name(), cat);
        }
        return saved;
    }

    private void seedIndoreEvents(Map<String, EventCategory> categories) {
        if (eventRepository.count() > 0) {
            return;
        }

        // Verified Indore venue coordinates (Indore, Madhya Pradesh, India)
        final String IMG_TECH = "https://images.unsplash.com/photo-1540575467063-178a50c2df87?auto=format&fit=crop&w=1200&q=80";
        final String IMG_WORKSHOP = "https://images.unsplash.com/photo-1515187029135-18ee286d815b?auto=format&fit=crop&w=1200&q=80";
        final String IMG_RUN = "https://images.unsplash.com/photo-1452626038306-9aae5e071dd3?auto=format&fit=crop&w=1200&q=80";
        final String IMG_CYCLE = "https://images.unsplash.com/photo-1517649763962-0c623066013b?auto=format&fit=crop&w=1200&q=80";
        final String IMG_MELA = "https://images.unsplash.com/photo-1533174072545-7a4b6ad7a6c3?auto=format&fit=crop&w=1200&q=80";
        final String IMG_FOOD = "https://images.unsplash.com/photo-1555939594-58d7cb561ad1?auto=format&fit=crop&w=1200&q=80";
        final String IMG_EDU = "https://images.unsplash.com/photo-1523580494863-6f3031224c94?auto=format&fit=crop&w=1200&q=80";
        final String IMG_ROBOT = "https://images.unsplash.com/photo-1485827404703-89b55fcc595e?auto=format&fit=crop&w=1200&q=80";
        final String IMG_BIZ = "https://images.unsplash.com/photo-1556761175-5973dc0f32e7?auto=format&fit=crop&w=1200&q=80";
        final String IMG_MUSIC = "https://images.unsplash.com/photo-1470229722913-7c0e2dbbafd3?auto=format&fit=crop&w=1200&q=80";
        final String IMG_ART = "https://images.unsplash.com/photo-1513364776144-60967b0f800f?auto=format&fit=crop&w=1200&q=80";

        List<Event> events = new ArrayList<>();

        // A. Technology Events (8)
        events.add(buildIndoreEvent(
                "Indore Tech Summit",
                "[DEMO DATA] Flagship Central India technology summit covering enterprise AI, geospatial platforms, and digital infrastructure in Indore.",
                "Technology", categories.get("Technology"),
                LocalDate.of(2026, 12, 20), LocalTime.of(9, 30), LocalTime.of(17, 30),
                "Brilliant Convention Centre", "Vijay Nagar", "Plot No. 5, Scheme 78 Part II, Vijay Nagar, Indore, MP 452010",
                22.7533, 75.8937, IMG_TECH,
                "Malwa Tech Forum", "summit@malwatech.in", 1800));

        events.add(buildIndoreEvent(
                "AI and Generative AI Workshop",
                "[DEMO DATA] Hands-on workshop on LLM fine-tuning, RAG pipelines, and applied generative AI engineering at IIT Indore.",
                "Technology", categories.get("Technology"),
                LocalDate.of(2027, 1, 16), LocalTime.of(10, 0), LocalTime.of(16, 30),
                "IIT Indore", "Simrol", "Khandwa Rd, Simrol, Indore, Madhya Pradesh 453552",
                22.5204, 75.9207, IMG_WORKSHOP,
                "IIT Indore AI Society", "ai.society@iiti-demo.in", 420));

        events.add(buildIndoreEvent(
                "Hackathon Indore",
                "[DEMO DATA] 36-hour civic and smart-city coding hackathon bringing student and startup teams together at SGSITS.",
                "Technology", categories.get("Technology"),
                LocalDate.of(2027, 2, 6), LocalTime.of(9, 0), LocalTime.of(21, 0),
                "SGSITS Indore", "Vallabh Nagar", "23 Sir M. Visvesvaraya Marg, Vallabh Nagar, Indore, MP 452003",
                22.7252, 75.8717, IMG_TECH,
                "Indore Dev Guild", "hackathon@indoredev.in", 650));

        events.add(buildIndoreEvent(
                "Startup and Innovation Expo",
                "[DEMO DATA] Product showcase for SaaS, agritech, and deep-tech startups emerging from Madhya Pradesh.",
                "Technology", categories.get("Technology"),
                LocalDate.of(2027, 3, 12), LocalTime.of(10, 0), LocalTime.of(18, 0),
                "Brilliant Convention Centre", "Vijay Nagar", "Scheme 78 Part II, Vijay Nagar, Indore, MP 452010",
                22.7533, 75.8937, IMG_BIZ,
                "MP Innovation Council", "expo@mpinnovate.in", 1400));

        events.add(buildIndoreEvent(
                "Java Developer Meetup",
                "[DEMO DATA] Community meetup exploring Java 21+, Spring Boot 3 microservices, virtual threads, and JPA tuning.",
                "Technology", categories.get("Technology"),
                LocalDate.of(2026, 12, 27), LocalTime.of(11, 0), LocalTime.of(14, 30),
                "Vijay Nagar", "Vijay Nagar", "Scheme 54, AB Road, Vijay Nagar, Indore, MP 452010",
                22.7530, 75.8948, IMG_WORKSHOP,
                "Indore JUG", "jug@indorejava.in", 220));

        events.add(buildIndoreEvent(
                "Cloud Computing Workshop",
                "[DEMO DATA] Practical cloud architecture lab covering Kubernetes, serverless APIs, and observability.",
                "Technology", categories.get("Technology"),
                LocalDate.of(2026, 8, 22), LocalTime.of(10, 0), LocalTime.of(16, 0),
                "Devi Ahilya Vishwavidyalaya", "Khandwa Road", "Takshashila Campus, Khandwa Rd, Indore, MP 452001",
                22.6812, 75.8797, IMG_WORKSHOP,
                "DAVV Cloud Club", "cloud@davv-demo.in", 340));

        events.add(buildIndoreEvent(
                "Cyber Security Awareness Event",
                "[DEMO DATA] Interactive seminar on zero-trust security, OWASP API defense, and digital forensics.",
                "Technology", categories.get("Technology"),
                LocalDate.of(2026, 10, 14), LocalTime.of(10, 30), LocalTime.of(16, 0),
                "SGSITS Indore", "Vallabh Nagar", "23 Park Road, Vallabh Nagar, Indore, MP 452003",
                22.7252, 75.8717, IMG_TECH,
                "Central India Cyber Cell", "cyber@indoresec.in", 480));

        events.add(buildIndoreEvent(
                "Web Development Bootcamp",
                "[DEMO DATA] Full-stack React, Tailwind CSS, and REST API integration bootcamp for aspiring web engineers.",
                "Technology", categories.get("Technology"),
                LocalDate.of(2027, 1, 30), LocalTime.of(9, 30), LocalTime.of(17, 0),
                "Vijay Nagar", "Vijay Nagar", "Orbit Mall Wing, AB Road, Vijay Nagar, Indore, MP 452010",
                22.7518, 75.8955, IMG_WORKSHOP,
                "CodeIndore Academy", "bootcamp@codeindore.in", 300));

        // B. Running and Sports Events (6)
        events.add(buildIndoreEvent(
                "Indore Marathon",
                "[DEMO DATA] Annual full and half marathon uniting runners across Indore starting from Nehru Stadium.",
                "Running & Sports", categories.get("Running & Sports"),
                LocalDate.of(2027, 2, 14), LocalTime.of(5, 30), LocalTime.of(11, 0),
                "Nehru Stadium", "Residency Area", "Nehru Stadium Rd, Residency Area, Indore, MP 452001",
                22.7076, 75.8772, IMG_RUN,
                "Indore Runners Association", "marathon@indorurun.in", 4500));

        events.add(buildIndoreEvent(
                "Indore Night Run",
                "[DEMO DATA] Illuminated heritage night run looping around historic Rajwada and central Indore boulevards.",
                "Running & Sports", categories.get("Running & Sports"),
                LocalDate.of(2026, 12, 26), LocalTime.of(19, 30), LocalTime.of(22, 30),
                "Rajwada Palace", "Rajwada", "Rajwada Circle, Old Indore, Indore, MP 452002",
                22.7177, 75.8545, IMG_RUN,
                "Indore Striders", "nightrun@indorestriders.in", 2200));

        events.add(buildIndoreEvent(
                "5K Fitness Run",
                "[DEMO DATA] Morning community 5K run promoting active lifestyles around lush Meghdoot Garden.",
                "Running & Sports", categories.get("Running & Sports"),
                LocalDate.of(2027, 1, 10), LocalTime.of(6, 0), LocalTime.of(9, 0),
                "Meghdoot Garden", "Vijay Nagar", "Meghdoot Upvan, Scheme 54, Vijay Nagar, Indore, MP 452010",
                22.7485, 75.8926, IMG_RUN,
                "FitIndore Collective", "fit5k@fitindore.in", 1100));

        events.add(buildIndoreEvent(
                "10K City Run",
                "[DEMO DATA] Timed 10K endurance run along the scenic lakeside track at Atal Bihari Vajpayee Regional Park.",
                "Running & Sports", categories.get("Running & Sports"),
                LocalDate.of(2026, 9, 20), LocalTime.of(6, 0), LocalTime.of(9, 30),
                "Atal Bihari Vajpayee Regional Park", "Pipliyapala", "Pipliyapala Ring Road, Indore, MP 452014",
                22.6819, 75.8624, IMG_RUN,
                "Indore Athletics Club", "10k@indoreathletics.in", 1600));

        events.add(buildIndoreEvent(
                "Cycling Championship",
                "[DEMO DATA] Regional road and criterium cycling race hosted around Pipliyapala Regional Park.",
                "Running & Sports", categories.get("Running & Sports"),
                LocalDate.of(2027, 3, 21), LocalTime.of(6, 15), LocalTime.of(11, 30),
                "Pipliyapala Regional Park", "Pipliyapala", "Pipliyapala Chowk, Regional Park Rd, Indore, MP 452014",
                22.6825, 75.8615, IMG_CYCLE,
                "Malwa Cycling Federation", "cycle@malwacycling.in", 850));

        events.add(buildIndoreEvent(
                "Fitness and Wellness Event",
                "[DEMO DATA] Outdoor yoga, mobility sessions, and sports nutrition clinics on the historic Daly College grounds.",
                "Running & Sports", categories.get("Running & Sports"),
                LocalDate.of(2026, 6, 21), LocalTime.of(6, 30), LocalTime.of(10, 30),
                "Daly College", "Residency Area", "Residency Area, Indore, MP 452001",
                22.7011, 75.8878, IMG_RUN,
                "Indore Wellness Trust", "wellness@indoretrust.in", 750));

        // C. Mela and Cultural Events (8)
        events.add(buildIndoreEvent(
                "Indore Trade Fair",
                "[DEMO DATA] Multi-sector consumer trade fair featuring textiles, home decor, electronics, and local artisans.",
                "Mela & Cultural", categories.get("Mela & Cultural"),
                LocalDate.of(2027, 1, 22), LocalTime.of(11, 0), LocalTime.of(21, 30),
                "Lal Bagh Palace", "Lal Bagh", "Nai Duniya, Lal Bagh Road, Indore, MP 452007",
                22.6997, 75.8473, IMG_MELA,
                "Indore Vyapar Mela Samiti", "tradefair@indoremela.in", 5000));

        events.add(buildIndoreEvent(
                "Malwa Utsav",
                "[DEMO DATA] Celebrated cultural festival showcasing folk dances, classical music, and Malwa heritage crafts.",
                "Mela & Cultural", categories.get("Mela & Cultural"),
                LocalDate.of(2026, 5, 15), LocalTime.of(16, 0), LocalTime.of(22, 0),
                "Lal Bagh Palace", "Lal Bagh", "Lal Bagh Palace Grounds, Indore, MP 452007",
                22.6997, 75.8473, IMG_MELA,
                "Malwa Sanskriti Parishad", "utsv@malwaculture.in", 3800));

        events.add(buildIndoreEvent(
                "Indore Food Festival",
                "[DEMO DATA] Culinary celebration of poha-jalebi, bhutte ka kees, garadu, and street delicacies at Chappan Dukan.",
                "Mela & Cultural", categories.get("Mela & Cultural"),
                LocalDate.of(2026, 12, 24), LocalTime.of(12, 0), LocalTime.of(23, 0),
                "Chappan Dukan", "New Palasia", "56 Dukan Street, New Palasia, Indore, MP 452001",
                22.7244, 75.8839, IMG_FOOD,
                "Indore Zayka Guild", "foodfest@indorezayka.in", 4200));

        events.add(buildIndoreEvent(
                "Traditional Handicraft Mela",
                "[DEMO DATA] Exhibition of Maheshwari sarees, Bagh prints, terracotta pottery, and tribal art at Gandhi Hall.",
                "Mela & Cultural", categories.get("Mela & Cultural"),
                LocalDate.of(2027, 2, 19), LocalTime.of(10, 30), LocalTime.of(20, 30),
                "Gandhi Hall", "MG Road", "Mahatma Gandhi Rd, Near Regal Square, Indore, MP 452001",
                22.7219, 75.8669, IMG_ART,
                "MP Hastshilp Nigam", "crafts@mphastshilp.in", 2400));

        events.add(buildIndoreEvent(
                "Diwali Mela",
                "[DEMO DATA] Festive market with diyas, rangoli competitions, traditional sweets, and cultural performances.",
                "Mela & Cultural", categories.get("Mela & Cultural"),
                LocalDate.of(2026, 11, 2), LocalTime.of(15, 0), LocalTime.of(22, 30),
                "Rajwada Palace", "Rajwada", "Rajwada Chowk, Old Indore, Indore, MP 452002",
                22.7177, 75.8545, IMG_MELA,
                "Rajwada Utsav Samiti", "diwali@rajwadautsav.in", 4800));

        events.add(buildIndoreEvent(
                "Navratri Garba Festival",
                "[DEMO DATA] Nine-night traditional garba and dandiya raas celebration with live folk orchestra.",
                "Mela & Cultural", categories.get("Mela & Cultural"),
                LocalDate.of(2026, 10, 18), LocalTime.of(19, 0), LocalTime.of(23, 0),
                "Phoenix Citadel Mall", "MR 10 Bypass", "MR 10 Bypass Junction, Nipania, Indore, MP 452010",
                22.7596, 75.9324, IMG_MUSIC,
                "Indore Garba Mandal", "garba@indoremandal.in", 3600));

        events.add(buildIndoreEvent(
                "Cultural Heritage Festival",
                "[DEMO DATA] Evening showcase of Holkar-era history, classical recitals, and regional theatre at Gandhi Hall.",
                "Mela & Cultural", categories.get("Mela & Cultural"),
                LocalDate.of(2027, 4, 8), LocalTime.of(17, 0), LocalTime.of(21, 30),
                "Gandhi Hall", "MG Road", "MG Road, Regal Square, Indore, MP 452001",
                22.7219, 75.8669, IMG_MELA,
                "Holkar Heritage Society", "heritage@holkarsociety.in", 1500));

        events.add(buildIndoreEvent(
                "Street Food Carnival",
                "[DEMO DATA] Weekend night food carnival celebrating Indore's iconic clean street-food culture.",
                "Mela & Cultural", categories.get("Mela & Cultural"),
                LocalDate.of(2027, 1, 18), LocalTime.of(16, 0), LocalTime.of(23, 0),
                "Chappan Dukan", "New Palasia", "Chappan Dukan Food Walk, New Palasia, Indore, MP 452001",
                22.7244, 75.8839, IMG_FOOD,
                "Palasia Foodies Association", "carnival@palasiafood.in", 3500));

        // D. Educational Events (6)
        events.add(buildIndoreEvent(
                "Engineering Career Fair",
                "[DEMO DATA] Campus-wide recruitment, resume review, and technical interview fair for graduating engineers.",
                "Educational", categories.get("Educational"),
                LocalDate.of(2027, 2, 24), LocalTime.of(9, 30), LocalTime.of(17, 0),
                "Devi Ahilya Vishwavidyalaya", "Khandwa Road", "DAVV Takshashila Campus, Khandwa Rd, Indore, MP 452001",
                22.6812, 75.8797, IMG_EDU,
                "DAVV Placement Cell", "placements@davv-demo.in", 1900));

        events.add(buildIndoreEvent(
                "College Technical Fest",
                "[DEMO DATA] Annual inter-collegiate technical festival featuring hackathons, tech talks, and drone demos.",
                "Educational", categories.get("Educational"),
                LocalDate.of(2027, 3, 5), LocalTime.of(9, 0), LocalTime.of(20, 0),
                "IIT Indore", "Simrol", "IIT Indore Campus, Simrol, Indore, MP 453552",
                22.5204, 75.9207, IMG_TECH,
                "Fluxus Demo Committee", "techfest@iiti-demo.in", 2800));

        events.add(buildIndoreEvent(
                "Coding Competition",
                "[DEMO DATA] Algorithmic problem-solving and competitive programming contest hosted at SGSITS Indore.",
                "Educational", categories.get("Educational"),
                LocalDate.of(2026, 7, 18), LocalTime.of(10, 0), LocalTime.of(15, 0),
                "SGSITS Indore", "Vallabh Nagar", "23 Park Road, Vallabh Nagar, Indore, MP 452003",
                22.7252, 75.8717, IMG_EDU,
                "SGSITS Coding Club", "code@sgsits-demo.in", 520));

        events.add(buildIndoreEvent(
                "Robotics Workshop",
                "[DEMO DATA] Hands-on autonomous line-follower, ROS2 navigation, and embedded sensors workshop.",
                "Educational", categories.get("Educational"),
                LocalDate.of(2027, 1, 25), LocalTime.of(10, 0), LocalTime.of(16, 30),
                "IIT Indore", "Simrol", "Robotics Lab, IIT Indore, Simrol, Indore, MP 453552",
                22.5204, 75.9207, IMG_ROBOT,
                "Indore Robotics Circle", "robotics@iiti-demo.in", 360));

        events.add(buildIndoreEvent(
                "Science Exhibition",
                "[DEMO DATA] Student STEM innovation and renewable-energy model exhibition hosted at Daly College.",
                "Educational", categories.get("Educational"),
                LocalDate.of(2026, 11, 28), LocalTime.of(9, 30), LocalTime.of(16, 0),
                "Daly College", "Residency Area", "Daly College Campus, Residency Area, Indore, MP 452001",
                22.7011, 75.8878, IMG_EDU,
                "Indore Science Forum", "science@daly-demo.in", 950));

        events.add(buildIndoreEvent(
                "Career Guidance Seminar",
                "[DEMO DATA] Interactive counseling session on higher studies, GATE, product careers, and global fellowships.",
                "Educational", categories.get("Educational"),
                LocalDate.of(2026, 12, 29), LocalTime.of(11, 0), LocalTime.of(15, 0),
                "Devi Ahilya Vishwavidyalaya", "Khandwa Road", "DAVV Auditorium, Khandwa Rd, Indore, MP 452001",
                22.6812, 75.8797, IMG_EDU,
                "Malwa Career Mentors", "guidance@malwamentors.in", 600));

        // E. Business and Entertainment Events (5)
        events.add(buildIndoreEvent(
                "Startup Business Expo",
                "[DEMO DATA] B2B networking expo connecting Central India founders, angel syndicates, and MSME leaders.",
                "Business & Entertainment", categories.get("Business & Entertainment"),
                LocalDate.of(2027, 4, 16), LocalTime.of(10, 0), LocalTime.of(18, 30),
                "Brilliant Convention Centre", "Vijay Nagar", "Brilliant Convention Centre, Vijay Nagar, Indore, MP 452010",
                22.7533, 75.8937, IMG_BIZ,
                "Indore Angels Network", "bizexpo@indoreangels.in", 1300));

        events.add(buildIndoreEvent(
                "Entrepreneurship Summit",
                "[DEMO DATA] Keynote panels on scaling D2C brands, retail logistics, and SaaS exports from Tier-2 cities.",
                "Business & Entertainment", categories.get("Business & Entertainment"),
                LocalDate.of(2026, 4, 12), LocalTime.of(10, 0), LocalTime.of(17, 30),
                "Treasure Island Mall", "MG Road", "11 Tukoganj Main Rd, MG Road, Indore, MP 452001",
                22.7212, 75.8785, IMG_BIZ,
                "Central India Founders", "summit@cifounders.in", 780));

        events.add(buildIndoreEvent(
                "Music Festival",
                "[DEMO DATA] Open-air indie rock, Sufi fusion, and acoustic evening concert at Phoenix Citadel.",
                "Business & Entertainment", categories.get("Business & Entertainment"),
                LocalDate.of(2027, 2, 28), LocalTime.of(18, 0), LocalTime.of(22, 30),
                "Phoenix Citadel Mall", "MR 10 Bypass", "Phoenix Citadel Courtyard, MR 10 Bypass, Indore, MP 452010",
                22.7596, 75.9324, IMG_MUSIC,
                "Malwa Live Productions", "music@malwalive.in", 2900));

        events.add(buildIndoreEvent(
                "Photography Exhibition",
                "[DEMO DATA] Outdoor gallery of wildlife, street, and architectural photography across Madhya Pradesh.",
                "Business & Entertainment", categories.get("Business & Entertainment"),
                LocalDate.of(2027, 1, 14), LocalTime.of(10, 0), LocalTime.of(19, 0),
                "Meghdoot Garden", "Vijay Nagar", "Meghdoot Garden Walkway, Vijay Nagar, Indore, MP 452010",
                22.7485, 75.8926, IMG_ART,
                "Indore Lens Collective", "photo@indorelens.in", 640));

        events.add(buildIndoreEvent(
                "Art and Craft Exhibition",
                "[DEMO DATA] Contemporary canvas art, sculptures, and handcrafted decor showcase at Treasure Island Mall.",
                "Business & Entertainment", categories.get("Business & Entertainment"),
                LocalDate.of(2026, 3, 22), LocalTime.of(11, 0), LocalTime.of(20, 0),
                "Treasure Island Mall", "MG Road", "Atrium Level 1, Treasure Island Mall, MG Road, Indore, MP 452001",
                22.7212, 75.8785, IMG_ART,
                "Kalakriti Indore", "art@kalakriti-demo.in", 890));

        eventRepository.saveAll(events);
    }

    private Event buildIndoreEvent(
            String eventName,
            String description,
            String categoryName,
            EventCategory categoryEntity,
            LocalDate eventDate,
            LocalTime startTime,
            LocalTime endTime,
            String venueName,
            String area,
            String address,
            double latitude,
            double longitude,
            String eventImage,
            String organizerName,
            String organizerEmail,
            int expectedVisitors) {

        Organizer organizer = organizerRepository
                .findByEmailIgnoreCase(organizerEmail)
                .orElseGet(() -> organizerRepository.save(
                        new Organizer(organizerName, organizerEmail, "+91-731-4001200")));

        Event ev = new Event();
        ev.setEventName(eventName);
        ev.setDescription(description);
        ev.setCategory(categoryName);
        ev.setEventCategory(categoryEntity);
        ev.setEventDate(eventDate);
        ev.setStartTime(startTime);
        ev.setEndTime(endTime);
        ev.setVenueName(venueName);
        ev.setCity("Indore");
        ev.setState("Madhya Pradesh");
        ev.setCountry("India");
        ev.setArea(area);
        ev.setAddress(address);
        ev.setLatitude(latitude);
        ev.setLongitude(longitude);
        ev.setEventImage(eventImage);
        ev.setOrganizerName(organizerName);
        ev.setOrganizerEmail(organizerEmail);
        ev.setOrganizer(organizer);
        ev.setExpectedVisitors(expectedVisitors);
        ev.setIsDemoData(true);
        ev.setStatus(eventDate.isBefore(LocalDate.now()) ? EventStatus.COMPLETED : EventStatus.UPCOMING);
        return ev;
    }
}
