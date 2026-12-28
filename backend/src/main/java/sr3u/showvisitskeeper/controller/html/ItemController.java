package sr3u.showvisitskeeper.controller.html;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;
import sr3u.showvisitskeeper.dto.PagedCollection;
import sr3u.showvisitskeeper.dto.smart.Composition;
import sr3u.showvisitskeeper.dto.smart.CompositionType;
import sr3u.showvisitskeeper.dto.smart.Person;
import sr3u.showvisitskeeper.dto.smart.Production;
import sr3u.showvisitskeeper.dto.smart.Venue;
import sr3u.showvisitskeeper.dto.smart.Visit;
import sr3u.showvisitskeeper.dto.write.CompositionTypeWrite;
import sr3u.showvisitskeeper.dto.write.CompositionWrite;
import sr3u.showvisitskeeper.dto.write.PersonWrite;
import sr3u.showvisitskeeper.dto.write.ProductionWrite;
import sr3u.showvisitskeeper.dto.write.VenueWrite;
import sr3u.showvisitskeeper.dto.write.VisitWrite;
import sr3u.showvisitskeeper.exceptions.ForbiddenException;
import sr3u.showvisitskeeper.service.CompositionService;
import sr3u.showvisitskeeper.service.CompositionTypeService;
import sr3u.showvisitskeeper.service.CurrentUserContext;
import sr3u.showvisitskeeper.service.PersonService;
import sr3u.showvisitskeeper.service.ProductionService;
import sr3u.showvisitskeeper.service.VenueService;
import sr3u.showvisitskeeper.service.VisitService;

import java.util.Optional;
import java.util.UUID;

//@CrossOrigin(origins = "${app.cors.origins}", maxAge = 86400, methods = {
//        RequestMethod.GET,
//        RequestMethod.HEAD,
//        RequestMethod.POST,
//        RequestMethod.PUT,
//        RequestMethod.PATCH,
//        RequestMethod.DELETE,
//        RequestMethod.OPTIONS,
//        RequestMethod.TRACE
//})
@RestController
@RequestMapping("/item")
public class ItemController {
    @Autowired
    PersonService personService;
    @Autowired
    CompositionService compositionService;
    @Autowired
    CompositionTypeService compositionTypeService;
    @Autowired
    VisitService visitService;
    @Autowired
    VenueService venueService;

    @Autowired
    ProductionService productionService;

    @Autowired
    CurrentUserContext currentUserContext;

    @GetMapping("/person")
    public Object person(@RequestParam(name = "id") UUID id) {
        return personService.personInfo(id);
    }

    @PostMapping("/person")
    @ResponseStatus(HttpStatus.CREATED)
    public Person createPerson(@RequestBody PersonWrite person) {
        requireWrite();
        return personService.create(person);
    }

    @PutMapping("/person")
    public Person updatePerson(@RequestParam(name = "id") UUID id, @RequestBody PersonWrite person) {
        requireWrite();
        return personService.update(id, person);
    }

    @PostMapping("/person/merge")
    public Person mergePerson(@RequestParam(name = "keepId") UUID keepId,
                              @RequestParam(name = "removeId") UUID removeId,
                              @RequestBody PersonWrite person) {
        requireWrite();
        return personService.merge(keepId, removeId, person);
    }

    @DeleteMapping("/person")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void deletePerson(@RequestParam(name = "id") UUID id) {
        requireWrite();
        personService.delete(id);
    }

    @GetMapping("/composition")
    public Object composition(@RequestParam(name = "id") UUID id) {
        return compositionService.compositionInfo(id);
    }

    @PostMapping("/composition")
    @ResponseStatus(HttpStatus.CREATED)
    public Composition createComposition(@RequestBody CompositionWrite composition) {
        requireWrite();
        return compositionService.create(composition);
    }

    @PutMapping("/composition")
    public Composition updateComposition(@RequestParam(name = "id") UUID id, @RequestBody CompositionWrite composition) {
        requireWrite();
        return compositionService.update(id, composition);
    }

    @PostMapping("/composition/merge")
    public Composition mergeComposition(@RequestParam(name = "keepId") UUID keepId,
                                        @RequestParam(name = "removeId") UUID removeId,
                                        @RequestBody CompositionWrite composition) {
        requireWrite();
        return compositionService.merge(keepId, removeId, composition);
    }

    @DeleteMapping("/composition")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void deleteComposition(@RequestParam(name = "id") UUID id) {
        requireWrite();
        compositionService.delete(id);
    }

    @GetMapping("/composition_type")
    public Object compositionType(@RequestParam(name = "id") UUID id) {
        return compositionTypeService.compositionTypeInfo(id);
    }

    @PostMapping("/composition_type")
    @ResponseStatus(HttpStatus.CREATED)
    public CompositionType createCompositionType(@RequestBody CompositionTypeWrite compositionType) {
        requireWrite();
        return compositionTypeService.create(compositionType);
    }

    @PutMapping("/composition_type")
    public CompositionType updateCompositionType(@RequestParam(name = "id") UUID id, @RequestBody CompositionTypeWrite compositionType) {
        requireWrite();
        return compositionTypeService.update(id, compositionType);
    }

    @PostMapping("/composition_type/merge")
    public CompositionType mergeCompositionType(@RequestParam(name = "keepId") UUID keepId,
                                                @RequestParam(name = "removeId") UUID removeId,
                                                @RequestBody CompositionTypeWrite compositionType) {
        requireWrite();
        return compositionTypeService.merge(keepId, removeId, compositionType);
    }

    @DeleteMapping("/composition_type")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void deleteCompositionType(@RequestParam(name = "id") UUID id) {
        requireWrite();
        compositionTypeService.delete(id);
    }

    @GetMapping("/production")
    public Object production(@RequestParam(name = "id") UUID id) {
        return productionService.productionInfo(id);
    }

    @GetMapping("/production/search")
    public PagedCollection<?> searchProduction(
            @RequestParam(name = "id", required = false) UUID id,
            @RequestParam(name = "venueId", required = false) UUID venueId,
            @RequestParam(name = "directorId", required = false) UUID directorId,
            @RequestParam(name = "conductorId", required = false) UUID conductorId,
            @RequestParam(name = "artistId", required = false) UUID artistId,
            @RequestParam(name = "attendeeId", required = false) UUID attendeeId,
            @RequestParam(name = "composerId", required = false) UUID composerId,
            @RequestParam(name = "compositionId", required = false) UUID compositionId,
            @RequestParam(name = "compositionTypeId", required = false) UUID compositionTypeId,
            @RequestParam(name = "visitId", required = false) UUID visitId,
            @RequestParam(name = "page", required = false) Long page,
            @RequestParam(name = "pageSize", required = false) Long pageSize,
            @RequestParam(name = "s", required = false) String s,
            @RequestParam(name = "sortBy", required = false) String sortBy
    ) {
        return productionService.find(id, venueId, directorId, conductorId, composerId, visitId, artistId, attendeeId, compositionTypeId,
                compositionId,
                unbox(pageSize), unbox(page), s, sortBy);
    }

    @PostMapping("/production")
    @ResponseStatus(HttpStatus.CREATED)
    public Production createProduction(@RequestBody ProductionWrite production) {
        requireWrite();
        return productionService.create(production);
    }

    @PutMapping("/production")
    public Production updateProduction(@RequestParam(name = "id") UUID id, @RequestBody ProductionWrite production) {
        requireWrite();
        return productionService.update(id, production);
    }

    @PostMapping("/production/merge")
    public Production mergeProduction(@RequestParam(name = "keepId") UUID keepId,
                                      @RequestParam(name = "removeId") UUID removeId,
                                      @RequestBody ProductionWrite production) {
        requireWrite();
        return productionService.merge(keepId, removeId, production);
    }

    @DeleteMapping("/production")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void deleteProduction(@RequestParam(name = "id") UUID id) {
        requireWrite();
        productionService.delete(id);
    }

    @GetMapping("/visit")
    public Object visit(@RequestParam(name = "id") UUID id) {
        return visitService.visitInfo(id);
    }

    @PostMapping("/visit")
    @ResponseStatus(HttpStatus.CREATED)
    public Visit createVisit(@RequestBody VisitWrite visit) {
        requireWrite();
        return visitService.create(visit);
    }

    @PutMapping("/visit")
    public Visit updateVisit(@RequestParam(name = "id") UUID id, @RequestBody VisitWrite visit) {
        requireWrite();
        return visitService.update(id, visit);
    }

    @PostMapping("/visit/merge")
    public Visit mergeVisit(@RequestParam(name = "keepId") UUID keepId,
                            @RequestParam(name = "removeId") UUID removeId,
                            @RequestBody VisitWrite visit) {
        requireWrite();
        return visitService.merge(keepId, removeId, visit);
    }

    @DeleteMapping("/visit")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void deleteVisit(@RequestParam(name = "id") UUID id) {
        requireWrite();
        visitService.delete(id);
    }

    @GetMapping("/visit/search")
    public PagedCollection<?> searchVisit(@RequestParam(name = "id", required = false) UUID id,
                                          @RequestParam(name = "venueId", required = false) UUID venueId,
                                          @RequestParam(name = "directorId", required = false) UUID directorId,
                                          @RequestParam(name = "conductorId", required = false) UUID conductorId,
                                          @RequestParam(name = "artistId", required = false) UUID artistId,
                                          @RequestParam(name = "attendeeId", required = false) UUID attendeeId,
                                          @RequestParam(name = "composerId", required = false) UUID composerId,
                                          @RequestParam(name = "compositionId", required = false) UUID compositionId,
                                          @RequestParam(name = "compositionTypeId", required = false) UUID compositionTypeId,
                                          @RequestParam(name = "productionId", required = false) UUID productionId,
                                          @RequestParam(name = "page", required = false) Long page,
                                          @RequestParam(name = "pageSize", required = false) Long pageSize,
                                          @RequestParam(name = "sortBy", required = false) String sortBy
    ) {
        return visitService.find(id, venueId, directorId, conductorId, composerId, compositionId, artistId, attendeeId, compositionTypeId,
                productionId,
                unbox(pageSize), unbox(page), sortBy);
    }

    private void requireWrite() {
        if (!currentUserContext.require().canWrite()) {
            throw new ForbiddenException("WRITE or ADMIN role required");
        }
    }

    private static Long unbox(Long page) {
        return Optional.ofNullable(page).orElse(-1L);
    }

    @GetMapping("/composition/search")
    public PagedCollection<?> searchComposition(@RequestParam(name = "id", required = false) UUID id,
                                                @RequestParam(name = "venueId", required = false) UUID venueId,
                                                @RequestParam(name = "directorId", required = false) UUID directorId,
                                                @RequestParam(name = "conductorId", required = false) UUID conductorId,
                                                @RequestParam(name = "artistId", required = false) UUID artistId,
                                                @RequestParam(name = "attendeeId", required = false) UUID attendeeId,
                                                @RequestParam(name = "composerId", required = false) UUID composerId,
                                                @RequestParam(name = "compositionId", required = false) UUID compositionId,
                                                @RequestParam(name = "compositionTypeId", required = false) UUID compositionTypeId,
                                                @RequestParam(name = "productionId", required = false) UUID productionId,
                                                @RequestParam(name = "page", required = false) Long page,
                                                @RequestParam(name = "pageSize", required = false) Long pageSize,
                                                @RequestParam(name = "sortBy", required = false) String sortBy) {
        return compositionService.find(id, venueId, directorId, conductorId, composerId, compositionId, artistId, attendeeId, compositionTypeId,
                productionId,
                unbox(pageSize), unbox(page), sortBy);
    }

    @GetMapping("/venue")
    public Object venue(@RequestParam(name = "id") UUID id) {
        return venueService.venueInfo(id);
    }

    @PostMapping("/venue")
    @ResponseStatus(HttpStatus.CREATED)
    public Venue createVenue(@RequestBody VenueWrite venue) {
        requireWrite();
        return venueService.create(venue);
    }

    @PutMapping("/venue")
    public Venue updateVenue(@RequestParam(name = "id") UUID id, @RequestBody VenueWrite venue) {
        requireWrite();
        return venueService.update(id, venue);
    }

    @PostMapping("/venue/merge")
    public Venue mergeVenue(@RequestParam(name = "keepId") UUID keepId,
                            @RequestParam(name = "removeId") UUID removeId,
                            @RequestBody VenueWrite venue) {
        requireWrite();
        return venueService.merge(keepId, removeId, venue);
    }

    @DeleteMapping("/venue")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void deleteVenue(@RequestParam(name = "id") UUID id) {
        requireWrite();
        venueService.delete(id);
    }


}
